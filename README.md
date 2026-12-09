# Lab 06 · Kiểm thử Student API

API Node.js lưu dữ liệu trong bộ nhớ. Các endpoint hỗ trợ danh sách, chi tiết, thêm, sửa, xóa và tìm sinh viên. Cổng mặc định 3000 chỉ lắng nghe trên loopback.

```powershell
npm ci
npm test
npm run test:newman
npm start
```

Hủy `npm start` bằng Ctrl+C. Newman tự khởi động một API mới trên cổng tạm và ghi `reports/newman-report.json`. Có thể import collection vào Postman với biến `baseUrl` đặt thành `http://127.0.0.1:3000`. Với Git Bash dùng `bash ci-test.sh` sau khi cài dependency.

| Loại kiểm thử | Đối tượng | Bằng chứng |
|---|---|---|
| Chức năng | HTTP status, JSON và kết quả nghiệp vụ | Newman JSON và kiểm thử Node |
| SAST | Mã nguồn khi ứng dụng chưa chạy | Cấu hình SonarQube đã chuẩn bị. Cần instance SonarQube để sinh báo cáo |
| DAST | Hành vi khi ứng dụng đang chạy | Chưa có báo cáo ZAP thực tế |

SonarScanner đọc `sonar-project.properties` khi chạy trong môi trường đã cấu hình SonarQube. Thiết lập URL và thông tin xác thực tại môi trường chạy. Báo cáo ZAP, ảnh SonarQube và tiêu chí CI tích hợp đầy đủ chưa được kiểm chứng.

API chỉ dùng thư viện chuẩn Node.js. Để chạy riêng API, dùng `node server.js`. Newman chỉ dùng khi kiểm thử collection của lab. `npm audit --omit=dev` không ghi nhận mục cảnh báo ở phạm vi package runtime. Audit đầy đủ còn cảnh báo trong các gói kiểm thử. Xem [kết quả kiểm tra](evidence/static-and-dependency-checks.md).
