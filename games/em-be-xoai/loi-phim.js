// Lời dẫn và thứ tự cảnh của phim truyện Baby Mango. Đặc tả: docs/games/em-be-xoai-phim.md. Hình ở shared/art/phim.js.
/** Người dẫn phim, anh chọn 27/12/2026. Các câu khác trong nhà vẫn là Trúc Ly. */
export const GIONG_PHIM = 'Thiền Tâm Đức';
/** Mỗi cảnh: mã hình, lời đọc, số giây ngắn nhất. Đọc lâu hơn thì cảnh tự dài theo. */
export const PHIM = {
  'mo-dau': { ten: 'Mở đầu', canh: [
    ['goc-cay', 'Một trưa hè, Xoài và Be tìm thấy một quyển sách cũ.', 5.5],
    ['khi-da', 'Ngày xưa, trên đỉnh Hoa Quả Sơn, có một hòn đá nứt ra, và một chú khỉ nhảy vọt lên!', 7],
    ['long-cung', 'Chú học phép cưỡi mây, rồi xuống biển xin được cây gậy vàng.', 6],
    ['dai-nao', 'Lên trời làm quan, chú ăn vụng đào tiên, quậy tung cả Thiên Cung!', 6],
    ['ngu-hanh', 'Phật Tổ úp bàn tay xuống. Thế là chú phải nằm dưới núi năm trăm năm!', 7],
    ['thay-tro', 'Rồi có một người thầy đi ngang, cứu chú ra. Thêm Bát Giới, thêm Sa Tăng, thế là đủ bốn thầy trò.', 8],
    ['cau-treo', 'Họ vượt núi lửa, qua sông sâu, đi mãi tới Tây Thiên để lấy kinh.', 6.5],
    ['hoc-cay', 'Đang đọc tới đó thì... ơ kìa, hốc cây sáng lên! Á á á!', 6],
    ['kho-kinh', 'Cả bọn rơi trúng ngay kho kinh. Kinh bay đi mất hết rồi!', 6],
    ['chuong-vang', 'Phật Tổ nói: Nhặt đủ kinh về đây, ta sẽ mở đường cho các con về nhà!', 7],
    ['roi-xuong', 'Vậy là chuyến phiêu lưu bắt đầu!', 4],
  ] },
  'chuong-1': { ten: 'Vào chương 1', canh: [
    ['roi-kinh', 'Chương một, từ trứng đá tới bàn tay Phật! Bốn bạn rơi, rơi mãi giữa trời.', 7],
    ['hoa-than', 'Bụp! Qua mỗi đám mây, một bạn lại hóa thành thầy trò!', 6],
    ['nho-loi', 'Nhớ nhé, phải nhặt cho đủ kinh!', 4],
    ['trung-da', 'Ơ, phía dưới có bốn quả trứng đá. Tránh ra, tránh ra!', 5.5],
    ['ram', '', 2.2],
  ] },
};
export const LOI_PHIM = Object.values(PHIM).flatMap((p) => p.canh.map((c) => c[1])).filter(Boolean);
