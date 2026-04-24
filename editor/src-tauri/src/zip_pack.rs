use crate::error::AppResult;
use std::fs::File;
use std::io::{BufReader, Read, Write};
use std::path::Path;
use walkdir::WalkDir;
use zip::write::SimpleFileOptions;
use zip::CompressionMethod;

/// 把整个工程目录压缩为 zip。包含 project.db（按照用户选择"不隐藏"）。
/// 压缩级别较低，因为图片/视频本身已压缩。
///
/// 注意：目录条目必须带 `x` 位（0o755），否则在 macOS/Linux 上解压后目录
/// 无法被进入，导致 viewer.html 里引用的 `media/photos/*.jpg` 等相对资源
/// 全部被系统拒绝读取——图片/视频就看不到了。文件则用 0o644。
pub fn pack_project(project_root: &Path, output_zip: &Path) -> AppResult<u64> {
    let file = File::create(output_zip)?;
    let mut writer = zip::ZipWriter::new(file);

    let base = SimpleFileOptions::default()
        .compression_method(CompressionMethod::Deflated)
        .compression_level(Some(3));
    let file_options = base.unix_permissions(0o644);
    let dir_options = base.unix_permissions(0o755);

    let mut total_bytes: u64 = 0;

    for entry in WalkDir::new(project_root).into_iter().filter_map(Result::ok) {
        let path = entry.path();
        if path == project_root {
            continue;
        }
        let name = path
            .strip_prefix(project_root)
            .unwrap()
            .to_string_lossy()
            .replace('\\', "/");

        if entry.file_type().is_dir() {
            writer.add_directory(&name, dir_options)?;
            continue;
        }

        if entry.file_type().is_file() {
            writer.start_file(&name, file_options)?;
            let f = File::open(path)?;
            let mut reader = BufReader::new(f);
            let mut buf = [0u8; 64 * 1024];
            loop {
                let n = reader.read(&mut buf)?;
                if n == 0 {
                    break;
                }
                writer.write_all(&buf[..n])?;
                total_bytes += n as u64;
            }
        }
    }

    writer.finish()?;
    Ok(total_bytes)
}
