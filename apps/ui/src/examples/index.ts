import type { ComponentType } from "react";
import AccordionExample from "./accordion";
import AlertExample from "./alert";
import AlertDialogExample from "./alert-dialog";
import AspectRatioExample from "./aspect-ratio";
import AttachmentExample from "./attachment";
import AvatarExample from "./avatar";
import BadSignalExample from "./bad-signal";
import BadgeExample from "./badge";
import BankCardExample from "./bank-card";
import BillboardExample from "./billboard";
import BreadcrumbExample from "./breadcrumb";
import BrowserFrameExample from "./browser-frame";
import BubbleExample from "./bubble";
import ButtonExample from "./button";
import ButtonGroupExample from "./button-group";
import CalendarExample from "./calendar";
import CalloutExample from "./callout";
import CardExample from "./card";
import CardFanExample from "./card-fan";
import CarouselExample from "./carousel";
import ChartExample from "./chart";
import CheckboxExample from "./checkbox";
import CodeExample from "./code";
import CodeBlockExample from "./code-block";
import CodeStepsExample from "./code-steps";
import CollapsibleExample from "./collapsible";
import ComboboxExample from "./combobox";
import CommandExample from "./command";
import ContextMenuExample from "./context-menu";
import DataTableExample from "./data-table";
import DatePickerExample from "./date-picker";
import DialogExample from "./dialog";
import DirectionExample from "./direction";
import DockExample from "./dock";
import DotFieldExample from "./dot-field";
import DrawerExample from "./drawer";
import DropdownMenuExample from "./dropdown-menu";
import EmptyExample from "./empty";
import FieldExample from "./field";
import FileUploadExample from "./file-upload";
import FoggyWindowExample from "./foggy-window";
import FormExample from "./form";
import GoldenSeamsExample from "./golden-seams";
import HoverCardExample from "./hover-card";
import InputExample from "./input";
import InputGroupExample from "./input-group";
import InputOtpExample from "./input-otp";
import ItemExample from "./item";
import JellyLettersExample from "./jelly-letters";
import KbdExample from "./kbd";
import LabelExample from "./label";
import LinkButtonExample from "./link-button";
import MarkerExample from "./marker";
import MenubarExample from "./menubar";
import MessageExample from "./message";
import MessageScrollerExample from "./message-scroller";
import NativeSelectExample from "./native-select";
import NavbarExample from "./navbar";
import NavigationMenuExample from "./navigation-menu";
import PaginationExample from "./pagination";
import PhotoLineExample from "./photo-line";
import PhotoTunnelExample from "./photo-tunnel";
import PopoverExample from "./popover";
import ProgressExample from "./progress";
import QuestionnaireExample from "./questionnaire";
import RadioGroupExample from "./radio-group";
import RecordFanExample from "./record-fan";
import ResizableExample from "./resizable";
import RichTextEditorExample from "./rich-text-editor";
import ScratchOffExample from "./scratch-off";
import ScrollAreaExample from "./scroll-area";
import SelectExample from "./select";
import SeparatorExample from "./separator";
import SheetExample from "./sheet";
import ShellSessionExample from "./shell-session";
import SidebarExample from "./sidebar";
import SkeletonExample from "./skeleton";
import SlideWheelExample from "./slide-wheel";
import SliderExample from "./slider";
import SonnerExample from "./sonner";
import SpinnerExample from "./spinner";
import StepperExample from "./stepper";
import StoryReelExample from "./story-reel";
import SwitchExample from "./switch";
import TableExample from "./table";
import TabsExample from "./tabs";
import TapeShelfExample from "./tape-shelf";
import TextWakeExample from "./text-wake";
import TextareaExample from "./textarea";
import TitleArcExample from "./title-arc";
import ToastExample from "./toast";
import ToggleExample from "./toggle";
import ToggleGroupExample from "./toggle-group";
import TooltipExample from "./tooltip";
import TraceExample from "./trace";
import TypographyExample from "./typography";
import WavePlayerExample from "./wave-player";
import WordFlockExample from "./word-flock";
import WorkflowExample from "./workflow";
import WorldMapExample from "./world-map";

export const EXAMPLES: Record<string, ComponentType> = {
  accordion: AccordionExample,
  alert: AlertExample,
  "alert-dialog": AlertDialogExample,
  "aspect-ratio": AspectRatioExample,
  attachment: AttachmentExample,
  avatar: AvatarExample,
  "bad-signal": BadSignalExample,
  badge: BadgeExample,
  "bank-card": BankCardExample,
  billboard: BillboardExample,
  breadcrumb: BreadcrumbExample,
  "browser-frame": BrowserFrameExample,
  bubble: BubbleExample,
  button: ButtonExample,
  "button-group": ButtonGroupExample,
  calendar: CalendarExample,
  callout: CalloutExample,
  card: CardExample,
  "card-fan": CardFanExample,
  carousel: CarouselExample,
  chart: ChartExample,
  checkbox: CheckboxExample,
  code: CodeExample,
  "code-block": CodeBlockExample,
  "code-steps": CodeStepsExample,
  collapsible: CollapsibleExample,
  combobox: ComboboxExample,
  command: CommandExample,
  "context-menu": ContextMenuExample,
  "data-table": DataTableExample,
  "date-picker": DatePickerExample,
  dialog: DialogExample,
  direction: DirectionExample,
  dock: DockExample,
  "dot-field": DotFieldExample,
  drawer: DrawerExample,
  "dropdown-menu": DropdownMenuExample,
  empty: EmptyExample,
  field: FieldExample,
  "file-upload": FileUploadExample,
  "foggy-window": FoggyWindowExample,
  form: FormExample,
  "golden-seams": GoldenSeamsExample,
  "hover-card": HoverCardExample,
  input: InputExample,
  "input-group": InputGroupExample,
  "input-otp": InputOtpExample,
  item: ItemExample,
  "jelly-letters": JellyLettersExample,
  kbd: KbdExample,
  label: LabelExample,
  "link-button": LinkButtonExample,
  marker: MarkerExample,
  menubar: MenubarExample,
  message: MessageExample,
  "message-scroller": MessageScrollerExample,
  "native-select": NativeSelectExample,
  navbar: NavbarExample,
  "navigation-menu": NavigationMenuExample,
  pagination: PaginationExample,
  "photo-line": PhotoLineExample,
  "photo-tunnel": PhotoTunnelExample,
  popover: PopoverExample,
  progress: ProgressExample,
  questionnaire: QuestionnaireExample,
  "radio-group": RadioGroupExample,
  "record-fan": RecordFanExample,
  resizable: ResizableExample,
  "rich-text-editor": RichTextEditorExample,
  "scratch-off": ScratchOffExample,
  "scroll-area": ScrollAreaExample,
  select: SelectExample,
  separator: SeparatorExample,
  sheet: SheetExample,
  "shell-session": ShellSessionExample,
  sidebar: SidebarExample,
  skeleton: SkeletonExample,
  "slide-wheel": SlideWheelExample,
  slider: SliderExample,
  sonner: SonnerExample,
  spinner: SpinnerExample,
  stepper: StepperExample,
  "story-reel": StoryReelExample,
  switch: SwitchExample,
  table: TableExample,
  tabs: TabsExample,
  "tape-shelf": TapeShelfExample,
  "text-wake": TextWakeExample,
  textarea: TextareaExample,
  "title-arc": TitleArcExample,
  toast: ToastExample,
  toggle: ToggleExample,
  "toggle-group": ToggleGroupExample,
  tooltip: TooltipExample,
  trace: TraceExample,
  typography: TypographyExample,
  "wave-player": WavePlayerExample,
  "word-flock": WordFlockExample,
  workflow: WorkflowExample,
  "world-map": WorldMapExample,
};
