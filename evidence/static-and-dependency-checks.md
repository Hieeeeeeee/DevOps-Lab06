# Kiểm tra mã và phụ thuộc

Đã chạy ngày 09/12/2026 trên Windows với Node.js 22.23.5, npm 10.9.9 và Git Bash.

| Kiểm tra | Kết quả |
| --- | --- |
| `node --check` trên server, trình chạy Newman và file test | 3 file hợp lệ về cú pháp |
| `bash ci-test.sh` | Exit 0. Bộ test Node qua 1/1. Newman qua 5/5 request và 13/13 assertion. Report JSON được tạo. |
| `npm audit --omit=dev` | Exit 0. Không có mục cảnh báo package trong phạm vi runtime. API dùng thư viện chuẩn Node.js. |
| `npm audit` với lockfile của repo | Exit 1. Có 19 mục trong đồ thị phụ thuộc kiểm thử Newman, gồm 6 moderate, 12 high và 1 critical. |
| Thử Newman 6.2.3 với lockfile tạm | Registry vẫn báo cùng số lượng. npm đề xuất chuyển về 4.6.1 bằng thay đổi major. Giữ lockfile hiện tại để chạy collection đã kiểm chứng. |

`npm audit` đối chiếu phụ thuộc với cơ sở dữ liệu advisory. Kết quả kiểm tra cú pháp và phụ thuộc chưa đáp ứng tiêu chí phân tích mã nguồn SonarQube hoặc báo cáo chạy ZAP.
