export type Language = "de" | "en";

const germanMessages = {
  navigation: "Navigation",
  home: "Start",
  expandNavigation: "Navigation ausklappen",
  collapseNavigation: "Navigation einklappen",
  language: "Sprache",
  version: "Version",
  account: "Benutzerkonto",
  myGroups: "Meine Gruppen",
  signOut: "Ausloggen",
  greeting: "Hallo",
  yourGroups: "Deine Gruppen",
  noGroups: "Keine Gruppen gefunden.",
  signIn: "Anmelden",
  signInDescription: "Melde dich mit deinem Microsoft-Konto an, um fortzufahren.",
  signInWithMicrosoft: "Mit Microsoft anmelden",
  signInPending: "Anmeldung laeuft...",
  cancelSignIn: "Anmeldung abbrechen",
  popupBlocked: "Das Anmeldefenster wurde blockiert. Bitte Popups fuer diese Anwendung zulassen.",
  sessionUnavailable: "Die Sitzung ist im IFrame nicht verfuegbar. Bitte Drittanbieter-Cookies fuer diese Anwendung zulassen.",
  sessionCheckFailed: "Die Anmeldung konnte nicht geprueft werden. Bitte erneut versuchen.",
  signInTimedOut: "Keine Sitzung erkannt. Bitte Popup und Drittanbieter-Cookies pruefen und erneut anmelden.",
  signInFailed: "Die Anmeldung konnte nicht gestartet werden. Bitte erneut versuchen.",
  signInComplete: "Die Anmeldung war erfolgreich.",
  returnToApp: "Zur Anwendung",
};

export type Messages = { [Key in keyof typeof germanMessages]: string };

const englishMessages: Messages = {
  navigation: "Navigation",
  home: "Home",
  expandNavigation: "Expand navigation",
  collapseNavigation: "Collapse navigation",
  language: "Language",
  version: "Version",
  account: "Account",
  myGroups: "My groups",
  signOut: "Sign out",
  greeting: "Hello",
  yourGroups: "Your groups",
  noGroups: "No groups found.",
  signIn: "Sign in",
  signInDescription: "Sign in with your Microsoft account to continue.",
  signInWithMicrosoft: "Sign in with Microsoft",
  signInPending: "Signing in...",
  cancelSignIn: "Cancel sign-in",
  popupBlocked: "The sign-in window was blocked. Please allow popups for this application.",
  sessionUnavailable: "The session is unavailable in the iframe. Please allow third-party cookies for this application.",
  sessionCheckFailed: "Sign-in could not be verified. Please try again.",
  signInTimedOut: "No session detected. Please check the popup and third-party cookies, then sign in again.",
  signInFailed: "Sign-in could not be started. Please try again.",
  signInComplete: "You have signed in successfully.",
  returnToApp: "Go to application",
};

export const TRANSLATIONS: Record<Language, Messages> = {
  de: germanMessages,
  en: englishMessages,
};