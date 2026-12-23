import type { ComponentType } from "react";
import * as accordion from "./accordion";
import * as alert from "./alert";
import * as alertDialog from "./alert-dialog";
import * as aspectRatio from "./aspect-ratio";
import * as attachment from "./attachment";
import * as avatar from "./avatar";
import * as badSignal from "./bad-signal";
import * as badge from "./badge";
import * as bankCard from "./bank-card";
import * as billboard from "./billboard";
import * as breadcrumb from "./breadcrumb";
import * as browserFrame from "./browser-frame";
import * as bubble from "./bubble";
import * as button from "./button";
import * as buttonGroup from "./button-group";
import * as calendar from "./calendar";
import * as callout from "./callout";
import * as card from "./card";
import * as cardFan from "./card-fan";
import * as carousel from "./carousel";
import * as chart from "./chart";
import * as checkbox from "./checkbox";
import * as code from "./code";
import * as codeBlock from "./code-block";
import * as codeSteps from "./code-steps";
import * as collapsible from "./collapsible";
import * as combobox from "./combobox";
import * as command from "./command";
import * as contextMenu from "./context-menu";
import * as dataTable from "./data-table";
import * as datePicker from "./date-picker";
import * as dialog from "./dialog";
import * as direction from "./direction";
import * as dock from "./dock";
import * as dotField from "./dot-field";
import * as drawer from "./drawer";
import * as dropdownMenu from "./dropdown-menu";
import * as empty from "./empty";
import * as field from "./field";
import * as fileUpload from "./file-upload";
import * as foggyWindow from "./foggy-window";
import * as form from "./form";
import * as goldenSeams from "./golden-seams";
import * as hoverCard from "./hover-card";
import * as input from "./input";
import * as inputGroup from "./input-group";
import * as inputOtp from "./input-otp";
import * as item from "./item";
import * as jellyLetters from "./jelly-letters";
import * as kbd from "./kbd";
import * as label from "./label";
import * as linkButton from "./link-button";
import * as marker from "./marker";
import * as menubar from "./menubar";
import * as message from "./message";
import * as messageScroller from "./message-scroller";
import * as nativeSelect from "./native-select";
import * as navbar from "./navbar";
import * as navigationMenu from "./navigation-menu";
import * as pagination from "./pagination";
import * as photoLine from "./photo-line";
import * as photoTunnel from "./photo-tunnel";
import * as popover from "./popover";
import * as progress from "./progress";
import * as questionnaire from "./questionnaire";
import * as radioGroup from "./radio-group";
import * as recordFan from "./record-fan";
import * as resizable from "./resizable";
import * as richTextEditor from "./rich-text-editor";
import * as scratchOff from "./scratch-off";
import * as scrollArea from "./scroll-area";
import * as select from "./select";
import * as separator from "./separator";
import * as sheet from "./sheet";
import * as shellSession from "./shell-session";
import * as sidebar from "./sidebar";
import * as skeleton from "./skeleton";
import * as slideWheel from "./slide-wheel";
import * as slider from "./slider";
import * as sonner from "./sonner";
import * as spinner from "./spinner";
import * as stepper from "./stepper";
import * as storyReel from "./story-reel";
import * as switches from "./switch";
import * as table from "./table";
import * as tabs from "./tabs";
import * as tapeShelf from "./tape-shelf";
import * as textWake from "./text-wake";
import * as textarea from "./textarea";
import * as titleArc from "./title-arc";
import * as toast from "./toast";
import * as toggle from "./toggle";
import * as toggleGroup from "./toggle-group";
import * as tooltip from "./tooltip";
import * as trace from "./trace";
import * as typography from "./typography";
import * as wavePlayer from "./wave-player";
import * as wordFlock from "./word-flock";
import * as workflow from "./workflow";
import * as worldMap from "./world-map";

/** Every component's further examples, by file name and then by export. */
export const MORE_EXAMPLES: Record<string, Record<string, ComponentType>> = {
  accordion: accordion,
  alert: alert,
  "alert-dialog": alertDialog,
  "aspect-ratio": aspectRatio,
  attachment: attachment,
  avatar: avatar,
  "bad-signal": badSignal,
  badge: badge,
  "bank-card": bankCard,
  billboard,
  breadcrumb: breadcrumb,
  "browser-frame": browserFrame,
  bubble: bubble,
  button: button,
  "button-group": buttonGroup,
  calendar: calendar,
  callout: callout,
  card: card,
  "card-fan": cardFan,
  carousel: carousel,
  chart: chart,
  checkbox: checkbox,
  code: code,
  "code-block": codeBlock,
  "code-steps": codeSteps,
  collapsible: collapsible,
  combobox: combobox,
  command: command,
  "context-menu": contextMenu,
  "data-table": dataTable,
  "date-picker": datePicker,
  dialog: dialog,
  direction: direction,
  dock,
  "dot-field": dotField,
  drawer: drawer,
  "dropdown-menu": dropdownMenu,
  empty: empty,
  field: field,
  "file-upload": fileUpload,
  "foggy-window": foggyWindow,
  form: form,
  "golden-seams": goldenSeams,
  "hover-card": hoverCard,
  input: input,
  "input-group": inputGroup,
  "input-otp": inputOtp,
  item: item,
  "jelly-letters": jellyLetters,
  kbd: kbd,
  label: label,
  "link-button": linkButton,
  marker: marker,
  menubar: menubar,
  message: message,
  "message-scroller": messageScroller,
  "native-select": nativeSelect,
  navbar: navbar,
  "navigation-menu": navigationMenu,
  pagination: pagination,
  "photo-line": photoLine,
  "photo-tunnel": photoTunnel,
  popover: popover,
  progress: progress,
  questionnaire: questionnaire,
  "radio-group": radioGroup,
  "record-fan": recordFan,
  resizable: resizable,
  "rich-text-editor": richTextEditor,
  "scratch-off": scratchOff,
  "scroll-area": scrollArea,
  select: select,
  separator: separator,
  sheet: sheet,
  "shell-session": shellSession,
  sidebar: sidebar,
  skeleton: skeleton,
  "slide-wheel": slideWheel,
  slider: slider,
  sonner: sonner,
  spinner: spinner,
  stepper: stepper,
  "story-reel": storyReel,
  switch: switches,
  table: table,
  tabs: tabs,
  "tape-shelf": tapeShelf,
  "text-wake": textWake,
  textarea: textarea,
  "title-arc": titleArc,
  toast: toast,
  toggle: toggle,
  "toggle-group": toggleGroup,
  tooltip: tooltip,
  trace: trace,
  typography: typography,
  "wave-player": wavePlayer,
  "word-flock": wordFlock,
  workflow: workflow,
  "world-map": worldMap,
};
