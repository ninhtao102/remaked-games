// Nhạc nền đã tải về shared/music/ (docs/12-nhac-nen.md). Kết quả duyệt nhớ theo thứ tự trong danh sách: chỉ thêm vào cuối, không đổi chỗ.
// lufs: độ to đo được. from, to: giây bắt đầu và kết thúc phần có tiếng. claim: đăng video lên YouTube có thể bị báo bản quyền.
const t = (file, name, by, id, lufs, from, to, note, claim = false) => ({ src: `/shared/music/${file}.mp3`, name, by, id, lufs, from, to, note, claim });
export const TRACKS = {
  sanh: [
    t('happy-baby-time', 'Happy Baby Time', 'ElectroAnimals', 586246, -12.1, 0.3, 129.6, 'To nhỏ đều. Dài hơn hai phút nên lâu mới lặp.'),
    t('bouncy-plant-parade', 'Bouncy Plant Parade', 'Ncone', 535720, -16.6, 0, 98.2, 'Nhạc game dễ thương. Đều nhất trong bốn bài, nhịp nảy.'),
    t('quan-nuoc-dau-lang', 'Quán Nước Đầu Làng Bên Luỹ Tre Xanh', 'VPRODMUSIC', 223238, -18.8, 1.6, 150.4, 'Đàn tranh, hợp đảo làng quê. Có đoạn to đoạn nhỏ.', true),
    t('sunny-ukulele', 'Sunny Ukulele', '331music', 590555, -12.9, 0.1, 107.6, 'Đàn ukulele, vào nhẹ rồi rộn dần.'),
  ],
  choi: [
    t('pizza-panic-chaos', 'Pizza Panic Chaos', '51604229', 542665, -13.5, 0.4, 92, 'Nhanh, kiểu rượt đuổi hoạt hình. To nhỏ khá đều.'),
    t('comedic-carnival', 'Comedic Carnival', 'Diamond_Tunes', 269428, -9.2, 0, 92.2, 'Nhanh nhất trong bốn bài, kiểu hội chợ.'),
    t('chase-the-clown', 'Chase The Clown', 'DIMMYSAD', 310444, -10.4, 0.7, 105.2, 'Nhiều bộ gõ, đều từ đầu tới cuối.', true),
    t('vietnamese-festival-vibe', 'Vietnamese Festival Vibe', 'VPRODMUSIC', 143594, -12.6, 0, 176.5, 'Không khí hội làng, nhanh. Dài ba phút.', true),
  ],
  ketqua: [
    t('win-and-win', 'Win and win', 'Naciux5', 368106, -11.1, 0.5, 39.4, 'Ngắn, vào thẳng, đều.'),
    t('children-party', 'Children Party 60 Seconds', 'Dominique_GARNIER', 629261, -14.2, 0.1, 58.6, 'Nhạc tiệc trẻ con, dài một phút.', true),
    t('champions-victory-winner', 'Champions Victory Winner', 'MFCC', 333682, -7.2, 0.4, 68.8, 'Kiểu nhạc vinh danh nhà vô địch, dồn dập.', true),
    t('mid-autumn-festival', 'Mid Autumn Festival', 'VPRODMUSIC', 144765, -13.6, 1.6, 155.6, 'Không khí Trung thu, đều, dài hơn hai phút.', true),
  ],
  // riêng của trò 5 Baby Mango, thêm vào sau bài em soạn. phach: một phách mấy giây. dau: giây ứng với phách 0 của trò; bắt đầu từ phách 16 của bài thì phần XOAY rơi đúng đoạn cao trào cuối (đo 26/12)
  nhay5: [{ ...t('travel-2026', 'Travel 2026', 'kawaiiwork', 574939, -9, 0, 160.5, 'Nhạc nhảy vui, có đoạn lặng rồi dồn lên. 128 phách một phút, nên mũi tên chậm hơn bản gốc một chút.'), phach: 60 / 128, dau: 7.53 }],
};
