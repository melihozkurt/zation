//! Mac'in Müzik ve Spotify uygulamaları: ne çalıyor, başlat ya da durdur, önceki, sonraki.
//! macOS her uygulama için ilk seferde izin sorar. Arayüz bu yüzden kullanıcı bir kez basana kadar hiç sormaz.

const UYG: [(&str, &str); 2] = [("Music", "com.apple.Music"), ("Spotify", "com.spotify.client")];

/// Yalnız buradaki uygulamalar ve işler; arayüzden gelen yazı koda hiç girmez. İzin penceresi açıkken basılan iş bekler.
fn betik(uyg: &str, is: &str) -> Option<String> {
    let (_, kimlik) = UYG.iter().find(|(ad, _)| *ad == uyg)?;
    // ses:0 – ses:100; sayı olarak okunur, yazı koda girmez
    let ses = is.strip_prefix("ses:").and_then(|n| n.parse::<u8>().ok()).filter(|n| *n <= 100).map(|n| format!("set sound volume to {n}"));
    let (sure, komut) = match is {
        _ if ses.is_some() => (60, ses.as_deref().unwrap_or_default()),
        "" => (4, ""),
        "oynat" => (60, "playpause\ndelay 0.2"),
        "onceki" => (60, "previous track\ndelay 0.2"),
        "sonraki" => (60, "next track\ndelay 0.2"),
        "geri" => (60, "set player position to (player position - 10)"),
        "ileri" => (60, "set player position to (player position + 10)"),
        _ => return None,
    };
    Some(format!(
        "tell application id \"{kimlik}\"\nwith timeout of {sure} seconds\n{komut}\nset h to (player state as text)\nset a to \"\"\ntry\nset a to (name of current track) & \" · \" & (artist of current track)\nend try\nreturn h & linefeed & a & linefeed & (sound volume as text)\nend timeout\nend tell"
    ))
}

/// Yaptırır ve hâlini döner: ilk satır "playing", "paused" ya da "stopped", ikincisi "şarkı · sanatçı". Kapalı uygulamaya yalnız sorulmaz (sormak onu açardı): boş döner.
#[tauri::command(async)]
pub fn muzik(uyg: String, is: String) -> Result<String, String> {
    let b = betik(&uyg, &is).ok_or("bilinmeyen iş")?;
    let son = format!("/{uyg}.app");
    if is.is_empty() && !crate::uygulama::uyg_calisan().iter().any(|y| y.trim_end_matches('/').ends_with(&son)) {
        return Ok(String::new());
    }
    let c = std::process::Command::new("/usr/bin/osascript").arg("-e").arg(b).output().map_err(|e| e.to_string())?;
    if c.status.success() {
        Ok(String::from_utf8_lossy(&c.stdout).trim_end().to_string())
    } else {
        Err(String::from_utf8_lossy(&c.stderr).trim().to_string())
    }
}

#[cfg(test)]
mod testler {
    use super::betik;
    #[test]
    fn yalniz_bilinen_uygulama_ve_is() {
        assert!(betik("Music", "").unwrap().starts_with("tell application id \"com.apple.Music\""));
        assert!(betik("Spotify", "sonraki").unwrap().contains("next track"));
        assert!(betik("Music", "geri").unwrap().contains("- 10"));
        assert!(betik("Spotify", "ses:40").unwrap().contains("set sound volume to 40"));
        assert!(betik("Music", "ses:101").is_none());
        assert!(betik("Music", "ses:4 \nquit").is_none());
        assert!(betik("Finder", "oynat").is_none());
        assert!(betik("Music", "quit").is_none());
        assert!(!betik("Music", "").unwrap().contains("playpause"));
    }
}
