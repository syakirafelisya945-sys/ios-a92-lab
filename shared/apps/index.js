// Registry semua app bawaan. Urutan array = urutan default di Home screen.
import calculator from "./calculator.js";
import calendar from "./calendar.js";
import camera from "./camera.js";
import clock from "./clock.js";
import compass from "./compass.js";
import contacts from "./contacts.js";
import facetime from "./facetime.js";
import files from "./files.js";
import health from "./health.js";
import journal from "./journal.js";
import mail from "./mail.js";
import maps from "./maps.js";
import messages from "./messages.js";
import music from "./music.js";
import notes from "./notes.js";
import phone from "./phone.js";
import photos from "./photos.js";
import reminders from "./reminders.js";
import safari from "./safari.js";
import settings from "./settings.js";
import shortcuts from "./shortcuts.js";
import stocks from "./stocks.js";
import tips from "./tips.js";
import translate from "./translate.js";
import voicememos from "./voicememos.js";
import wallet from "./wallet.js";
import weather from "./weather.js";
import books from "./books.js";
import appstore from "./appstore.js";

export const BUILTIN_APPS = [
  calculator,
  calendar,
  camera,
  clock,
  compass,
  contacts,
  facetime,
  files,
  health,
  journal,
  mail,
  maps,
  messages,
  music,
  notes,
  phone,
  photos,
  reminders,
  safari,
  settings,
  shortcuts,
  stocks,
  tips,
  translate,
  voicememos,
  wallet,
  weather,
  books,
  appstore,
];

export const APP_BY_ID = new Map(BUILTIN_APPS.map((app) => [app.id, app]));
