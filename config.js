// Site settings. Edit this file to rename the collection or connect the Google Sheet (see SETUP.md).
window.SITE = {
  name: "Freqlets",
  slug: "freqlets",
  // Google Apps Script web app URL (SETUP.md). Until it's set, the form says applications open soon.
  sheetEndpoint: '',
  // set to false to close applications
  open: true,
  // links shown in the top bar (leave empty to hide)
  xUrl: '',
  discordUrl: '',
  // Discord login (SETUP.md step 2): your Discord app's Client ID. Empty keeps a plain username box.
  discordClientId: '',
  // optional: your Discord server ID, to show players whether they've joined it
  discordServerId: '',
  // optional: when the list comes out, shown to players who applied, e.g. 'Dec 20'
  resultsDate: '',
  question: "Why do you want a Freqlet?",
  // ---- requirements (SETUP.md step 3). The backend reads this file too, so the checks can't be skipped. ----
  // your collection's X account applicants must follow, e.g. 'freqletsnft'
  xHandle: '',
  // posts applicants must like and repost, e.g. ['https://x.com/freqletsnft/status/1234567890']
  pinnedPosts: [],
  // X accounts younger than this can't apply (0 turns the check off)
  minXAgeDays: 30,
  // optional word shown in step 3, e.g. 'Ordinals' gives "Submit your Ordinals wallet"
  walletLabel: ''
  // applicants log in by proving their X account (a one-time code they post), then come back any time to check their status
};
