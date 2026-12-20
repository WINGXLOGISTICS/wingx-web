-- SPEC R18 mục 9b (Nhi thêm 20/12/2026): trọn gói hỏi thêm hải quan và kéo container từ cảng về kho.
-- Chỉ thêm cột có giá trị mặc định: lead cũ và client cũ không gửi các ô này vẫn lưu được.
ALTER TABLE leads
  ADD COLUMN aio_customs TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN aio_haulage TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN aio_port VARCHAR(40) NULL;
