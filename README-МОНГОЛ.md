# MONGOL NAMSHIN /admin – бодит GitHub удирдлага

Энэ багц одоо ажиллаж буй Next.js сайтын файлуудыг устгахгүй. Дараах файлуудыг **шинээр** нэмнэ:

- `app/admin/page.tsx` – админ нэвтрэх, хуудас сонгох, бичвэр солих, зураг нэмэх, код засварлах UI
- `app/admin/admin.css` – админ дизайн
- `app/api/admin/route.ts` – GitHub REST API-тай холбогдох серверийн зам

## Суулгах

`mongol-namshin` төслийн Terminal дээр:

```bash
unzip -o ~/Downloads/mongol-namshin-admin.zip -d .
npm run build
```

Хэрэв build OK бол:

```bash
git add app/admin app/api/admin
git commit -m "Add secure GitHub-connected admin"
git pull --rebase origin main
git push origin main
```

## Vercel тохиргоо – зайлшгүй шаардлагатай

Vercel → Project → Settings → Environment Variables → Production дээр:

- `MN_GITHUB_OWNER` = `mine834`
- `MN_GITHUB_REPO` = `mongolnamshin`
- `MN_GITHUB_BRANCH` = `main`
- `MN_GITHUB_TOKEN` = GitHub **fine-grained personal access token**. *Only selected repository* = `mongolnamshin`; **Contents: Read and write**. Энэ токеныг чат, код, GitHub-д **хэзээ ч бүү paste хий**. Зөвхөн Vercel Environment Variables дээр оруул.
- `MN_ADMIN_PASSWORD` = өөрийн зохиосон урт, 16+ тэмдэгттэй админ нууц үг (урт, давтагдашгүй байх нь чухал).
- `MN_ADMIN_SESSION_SECRET` = 32+ тэмдэгттэй санамсаргүй нууц. Terminal дээр `openssl rand -hex 32` гэж үүсгэж болно. Үр дүнг зөвхөн Vercel variables дээр тавь.

Environment Variables нэмсний дараа Vercel → Deployments → `Redeploy` хийнэ. Админ нь `https://mongolnamshin.vercel.app/admin` дээр нээгдэнэ.

## Яаж ажилладаг вэ?

1. Нууц үгээр нэвтэрнэ.
2. Хуудас сонгоно. Систем GitHub дээрх **яг одоогийн** файлыг уншина.
3. `Бичвэр солих` хэсэгт хуучин текст + шинэ текст оруулна. Хуучин текст **яг нэг удаа** таарсан тохиолдолд л өөрчлөлтийг бэлдэнэ.
4. `GitHub-д хадгалах` дарвал бодит GitHub commit үүснэ. Vercel амжилттай deploy хийсний дараа сайт дээр харагдана.
5. `Зураг нэмэх` нь GitHub `public/uploads/...` файл үүсгэнэ. Зургийн URL-г тухайн хуудсанд дараа нь солих хэрэгтэй.
6. `Код редактор` нь бүх кодыг засах боломжтой, буруу код Vercel build алдахад хүргэж болох тул зөвхөн шаардлагатай үед ашиглана.

## Чухал хязгаарлалт

Одоогийн сайт мэдээллээ JSX/TSX кодонд хадгалдаг учраас энэ нь **GitHub-д холбогдсон эхний шатны админ**, тусдаа database CMS биш. Бичвэрийг засахад үнэхээр сайт өөрчлөгдөнө. Гэхдээ аялал шинээр нэмэх, устгах, картуудын байршлыг өөрчлөх нь одоогоор TSX редактороор хийгдэнэ. Энгийн талбартай CRUD, захиалгын inbox, зураг сан, хэрэглэгчийн эрх шаардвал Supabase/Postgres өгөгдлийн сантай дараагийн шатны CMS хэрэгтэй.

GitHub token-д Contents read/write эрх олгох нь тухайн репозиторийн кодыг өөрчилж чадах хүчтэй эрх тул хамгаалалт чухал. Нууц үгээ бусадтай хуваалцахгүй, `/admin` хаягийг нээлттэй тараахгүй. Хэт өргөн GitHub эрх бүү өг. GitHub-ийн commits дотор өмнөх хувилбарууд хадгалагдана.
