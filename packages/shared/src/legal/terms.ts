import type { Language } from "@workspace/shared/i18n"

export type LegalSection = { heading: string; body: string }

// First draft. The team must review it before launch.
export const TERMS: Record<Language, LegalSection[]> = {
  en: [
    {
      heading: "Using PopCan",
      body: "PopCan helps you find songs, rate them, write reviews and share playlists. You must give true information when you create your account and keep your sign-in details safe.",
    },
    {
      heading: "Your content",
      body: "You own the reviews, playlists and other content you post. You allow PopCan to show it to other users as your visibility settings allow. Do not post content that is illegal, hateful or breaks the rights of others.",
    },
    {
      heading: "Song data",
      body: "Song, album and artist details come from public sources and may contain mistakes. Playing songs happens on other services such as Spotify and Apple Music, under their own terms.",
    },
    {
      heading: "Ending your account",
      body: "You can delete your account in settings at any time. We may suspend accounts that break these terms.",
    },
    {
      heading: "Changes",
      body: "We may change these terms. You agree once, and we will tell you about important changes.",
    },
  ],
  "zh-Hant": [
    {
      heading: "使用 PopCan",
      body: "PopCan 幫助你尋找歌曲、評分、撰寫評論和分享播放清單。建立帳戶時你必須提供真實資料，並妥善保管你的登入資料。",
    },
    {
      heading: "你的內容",
      body: "你擁有自己發佈的評論、播放清單及其他內容。你允許 PopCan 按你的可見度設定向其他用戶顯示這些內容。請勿發佈違法、仇恨或侵犯他人權利的內容。",
    },
    {
      heading: "歌曲資料",
      body: "歌曲、專輯和歌手資料來自公開來源，可能有錯誤。播放歌曲在 Spotify 和 Apple Music 等其他服務進行，並受其條款約束。",
    },
    {
      heading: "終止帳戶",
      body: "你可以隨時在設定中刪除帳戶。如帳戶違反本條款，我們可能會暫停該帳戶。",
    },
    {
      heading: "修改",
      body: "我們可能修改本條款。你只需同意一次，重要的修改我們會通知你。",
    },
  ],
}
