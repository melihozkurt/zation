//! Zation çekirdeği: React arayüzünün WebAssembly üzerinden çağırdığı saf mantık.
//!
//! Dışa açılan fonksiyonlar wasm-bindgen olmadan, düz C ABI ile çalışır:
//! JS tarafı `alloc` ile bellek ayırır, UTF-8 baytları yazar, işi yapan
//! fonksiyonu çağırır ve `dealloc` ile belleği geri verir.

use std::alloc::{Layout, alloc as raw_alloc, dealloc as raw_dealloc};

/// Adres çubuğuna yazılan metnin ne olduğu.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[repr(u32)]
pub enum InputKind {
    /// Arama sorgusu.
    Search = 0,
    /// Açılacak bir web adresi.
    Url = 1,
    /// Zation'ın kendi sayfası (`zation:notlar` gibi).
    Internal = 2,
}

pub fn classify(input: &str) -> InputKind {
    let s = input.trim();
    if s.is_empty() {
        return InputKind::Search;
    }
    let lower = s.to_ascii_lowercase();
    if lower.starts_with("zation:") {
        return InputKind::Internal;
    }
    if s.contains(char::is_whitespace) {
        return InputKind::Search;
    }
    if lower.starts_with("http://") || lower.starts_with("https://") {
        return InputKind::Url;
    }
    if lower.starts_with("localhost") {
        return InputKind::Url;
    }
    // Alan adı gibi görünüyor mu: nokta var, son parça en az 2 harf.
    let host = lower.split(['/', '?', '#']).next().unwrap_or("");
    let host = host.split(':').next().unwrap_or("");
    if let Some((name, tld)) = host.rsplit_once('.') {
        let tld_ok = tld.len() >= 2 && tld.chars().all(|c| c.is_ascii_alphabetic());
        let ip_ok = host.split('.').count() == 4
            && host.split('.').all(|p| p.parse::<u8>().is_ok());
        if (!name.is_empty() && tld_ok) || ip_ok {
            return InputKind::Url;
        }
    }
    InputKind::Search
}

/// Sekme arama için bulanık eşleşme puanı. Eşleşme yoksa -1.
///
/// Sorgunun harfleri hedefte sırayla geçmeli. Ardışık harfler, kelime başları
/// ve hedefin başında eşleşme daha yüksek puan alır.
pub fn fuzzy_score(query: &str, target: &str) -> i32 {
    let q: Vec<char> = query.trim().to_lowercase().chars().filter(|c| !c.is_whitespace()).collect();
    if q.is_empty() {
        return 0;
    }
    let t: Vec<char> = target.to_lowercase().chars().collect();
    let mut score = 0i32;
    let mut qi = 0usize;
    let mut prev_match: Option<usize> = None;
    for (ti, &c) in t.iter().enumerate() {
        if qi == q.len() {
            break;
        }
        if c != q[qi] {
            continue;
        }
        score += 1;
        if prev_match == Some(ti.wrapping_sub(1)) {
            score += 5;
        }
        let word_start = ti == 0 || !t[ti - 1].is_alphanumeric();
        if word_start {
            score += 8;
        }
        if ti == 0 {
            score += 4;
        }
        prev_match = Some(ti);
        qi += 1;
    }
    if qi < q.len() {
        return -1;
    }
    // Kısa hedefler biraz öne çıksın.
    score - (t.len() as i32 / 16)
}

// ---- WebAssembly sınırı ----

#[unsafe(no_mangle)]
pub extern "C" fn alloc(len: usize) -> *mut u8 {
    if len == 0 {
        return std::ptr::NonNull::<u8>::dangling().as_ptr();
    }
    let layout = Layout::array::<u8>(len).expect("geçersiz uzunluk");
    unsafe { raw_alloc(layout) }
}

/// # Safety
/// `ptr`, aynı `len` ile `alloc` tarafından döndürülmüş olmalı.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn dealloc(ptr: *mut u8, len: usize) {
    if len == 0 {
        return;
    }
    let layout = Layout::array::<u8>(len).expect("geçersiz uzunluk");
    unsafe { raw_dealloc(ptr, layout) }
}

unsafe fn read_str<'a>(ptr: *const u8, len: usize) -> &'a str {
    if len == 0 {
        return "";
    }
    let bytes = unsafe { std::slice::from_raw_parts(ptr, len) };
    std::str::from_utf8(bytes).unwrap_or("")
}

/// # Safety
/// `ptr`/`len` geçerli bir UTF-8 bellek bölgesini göstermeli.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn classify_input(ptr: *const u8, len: usize) -> u32 {
    classify(unsafe { read_str(ptr, len) }) as u32
}

/// # Safety
/// İki gösterici çifti de geçerli UTF-8 bellek bölgelerini göstermeli.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn fuzzy_match(q_ptr: *const u8, q_len: usize, t_ptr: *const u8, t_len: usize) -> i32 {
    let q = unsafe { read_str(q_ptr, q_len) };
    let t = unsafe { read_str(t_ptr, t_len) };
    fuzzy_score(q, t)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn classifies_inputs() {
        assert_eq!(classify("apple.com"), InputKind::Url);
        assert_eq!(classify("https://example.org/a b"), InputKind::Search);
        assert_eq!(classify("https://example.org/a"), InputKind::Url);
        assert_eq!(classify("localhost:5173"), InputKind::Url);
        assert_eq!(classify("192.168.1.1"), InputKind::Url);
        assert_eq!(classify("zation:notlar"), InputKind::Internal);
        assert_eq!(classify("safari sekme düzeni"), InputKind::Search);
        assert_eq!(classify("merhaba"), InputKind::Search);
        assert_eq!(classify("v1.2"), InputKind::Search);
    }

    #[test]
    fn fuzzy_ranks() {
        assert_eq!(fuzzy_score("xyz", "Notlar"), -1);
        assert!(fuzzy_score("not", "Notlar") > fuzzy_score("not", "Yeni Notlar Sayfası"));
        assert!(fuzzy_score("gh", "GitHub") > 0);
        assert_eq!(fuzzy_score("", "her şey"), 0);
    }
}
