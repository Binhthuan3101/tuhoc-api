import bcrypt from "bcrypt";

const samplePassword = "MatKhau@123";
const wrongPassword = "MatKhauSai@999";
const saltRounds = 10;
async function runBcryptCheck() {
  const hash1 = await bcrypt.hash(samplePassword, saltRounds);
  const hash2 = await bcrypt.hash(samplePassword, saltRounds);
  console.log("Mã băm lần 1:", hash1);
  console.log("Mã băm lần 2:", hash2);

  console.log("Hai mã băm có khác nhau không: ", hash1 !== hash2);

  const isValidMatch = await bcrypt.compare(samplePassword, hash1);
  const isWrongMatch = await bcrypt.compare(wrongPassword, hash1);

  console.log("So sánh mật khẩu đúng: ", isValidMatch);
  console.log("So sánh mật khẩu sai:", isWrongMatch);
}

runBcryptCheck().catch((err) => {
  console.error("Lỗi khi chạy script bcrypt:", err);
  process.exitCode = 1;
});
