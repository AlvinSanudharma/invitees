ALTER TABLE "TemplateVersion" ADD COLUMN "previewContent" JSONB;

UPDATE "TemplateVersion"
SET "previewContent" = '{"couple":{"partnerOneName":"Alya","partnerTwoName":"Raka","shortBio":"Dengan penuh sukacita, kami mengundang Anda untuk hadir dan menjadi bagian dari hari istimewa kami."},"event":{"title":"Akad & Resepsi","date":"Sabtu, 12 Desember 2026","time":"10.00 WIB","venue":"Gedung Serbaguna Jakarta"},"story":"Setiap langkah kecil membawa kami ke hari yang penuh makna ini. Terima kasih telah menjadi bagian dari cerita kami."}'::jsonb
WHERE "previewContent" IS NULL;
