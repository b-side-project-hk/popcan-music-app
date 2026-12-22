import type { Language } from "@workspace/shared/i18n"
import type { LegalSection } from "@workspace/shared/legal/terms"

// First draft. The team must review it before launch.
export const PRIVACY: Record<Language, LegalSection[]> = {
  en: [
    {
      heading: "What we collect",
      body: "We collect your email, your name, and what you do in the app, such as likes, listened songs, reviews and playlists. If you use Google, we get your name and email from Google.",
    },
    {
      heading: "How we use it",
      body: "We use your data to run your account, show your profile and activity as your visibility settings allow, and send sign-in codes by email.",
    },
    {
      heading: "Sharing",
      body: "We do not sell your data. We use service providers, such as email and storage services, only to run PopCan.",
    },
    {
      heading: "Passwords",
      body: "We store passwords only as one-way hashes. We check new passwords against known leaks without sending the full password.",
    },
    {
      heading: "Your choices",
      body: "You can change your profile and visibility in settings, and delete your account and all its data at any time.",
    },
  ],
  "zh-Hant": [
    {
      heading: "我們收集甚麼",
      body: "我們收集你的電郵、姓名，以及你在應用程式中的活動，例如讚好、已聽歌曲、評論和播放清單。如你使用 Google，我們會從 Google 取得你的姓名和電郵。",
    },
    {
      heading: "我們如何使用",
      body: "我們使用你的資料來運作帳戶、按你的可見度設定顯示你的個人檔案和活動，以及以電郵發送登入驗證碼。",
    },
    {
      heading: "分享",
      body: "我們不會出售你的資料。我們只會使用電郵和儲存等服務供應商來運作 PopCan。",
    },
    {
      heading: "密碼",
      body: "我們只以單向雜湊儲存密碼。我們會對照已知外洩資料檢查新密碼，但不會發送完整密碼。",
    },
    {
      heading: "你的選擇",
      body: "你可以在設定中修改個人檔案和可見度，並隨時刪除帳戶及其所有資料。",
    },
  ],
}
