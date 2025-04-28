// Central theme for the cashdesk SPA
// You can expand this with spacing, typography, etc. as needed
const theme = {
  background: "#1a1b26",
  surface: "#24283b",
  surface2: "#414868",
  primary: "#7aa2f7",
  secondary: "#bb9af7",
  text: "#c0caf5",
  textMuted: "#a9b1d6",
  error: "#ef5350", // balanced vivid red
  success: "#9ece6a",
  warning: "#e0af68",
  highlight: "#a6e3a1",
  border: "#313244",
  shadow: "rgba(30,34,46,0.2)",
  userCreditPositive: "#a6e3a1", // was hardcoded for positive credit
  userCreditNegative: "#ef5350", // balanced vivid red
  button: {
    // UserGrid (primary) button style
    primaryBg: "rgb(50,70,90)",
    primaryText: "#cdd6f4",
    primaryHoverBg: "rgb(40,60,80)",
    primaryShadow: 3,
    primaryRadius: 3,
    // Outlined (UserPage product) button style (BACKUP of old values)
    outlinedOldBg: "rgb(35,40,66)",
    outlinedOldText: "#fff",
    outlinedOldBorder: "#444",
    outlinedOldHoverBg: "rgb(45,50,86)",
    outlinedOldHoverBorder: "#6c7fd1",
    outlinedOldRadius: 3,
    outlinedOldShadow: 2,
    // Outlined (UserPage product) button style (now matches UserGrid)
    outlinedBg: "rgb(50,70,90)",
    outlinedText: "#cdd6f4",
    outlinedBorder: "none",
    outlinedHoverBg: "rgb(40,60,80)",
    outlinedHoverBorder: "none",
    outlinedRadius: 3,
    outlinedShadow: 3,
  },
};
export default theme;
