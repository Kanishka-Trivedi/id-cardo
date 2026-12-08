"use client";

import React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon,
  AddCircleIcon,
  Alert02Icon,
  AlertCircleIcon,
  ArchiveIcon,
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUpDownIcon,
  BanIcon,
  BarChartIcon,
  BookOpen01Icon,
  BubbleChatIcon,
  Building02Icon,
  Calendar01Icon,
  Call02Icon,
  Camera01Icon,
  Cancel01Icon,
  CancelCircleIcon,
  CheckListIcon,
  CheckmarkCircle02Icon,
  CheckmarkSquare02Icon,
  ClipboardIcon,
  Clock01Icon,
  CloudUploadIcon,
  Compass01Icon,
  Copy01Icon,
  CornerDownLeftIcon,
  CpuIcon,
  CreditCardIcon,
  CropIcon,
  DashboardSquare01Icon,
  Database01Icon,
  Delete02Icon,
  DeliveryTruck01Icon,
  Dollar01Icon,
  Download01Icon,
  DragDropVerticalIcon,
  DropletIcon,
  Factory01Icon,
  File01Icon,
  File02Icon,
  FileEditIcon,
  FileValidationIcon,
  FileVerifiedIcon,
  FilterIcon,
  FloppyDiskIcon,
  Folder01Icon,
  Globe02Icon,
  GraduationCapIcon,
  HashtagIcon,
  HeartHandshakeIcon,
  HelpCircleIcon,
  HistoryIcon,
  Home01Icon,
  InboxIcon,
  InformationCircleIcon,
  Invoice01Icon,
  Key01Icon,
  Layers01Icon,
  LifebuoyIcon,
  LinkSquare02Icon,
  Loading03Icon,
  Location01Icon,
  LockIcon,
  Logout01Icon,
  Mail01Icon,
  Menu01Icon,
  Message01Icon,
  Moon02Icon,
  MoreHorizontalIcon,
  Notification01Icon,
  PackageDeliveredIcon,
  PackageIcon,
  PaintBoardIcon,
  PauseCircleIcon,
  PencilEdit01Icon,
  PlayCircleIcon,
  PreferenceHorizontalIcon,
  PrinterIcon,
  QrCodeIcon,
  RefreshIcon,
  RotateLeft01Icon,
  RotateRight01Icon,
  ScanIcon,
  Search01Icon,
  SentIcon,
  ServerStack01Icon,
  Settings01Icon,
  Share01Icon,
  Shield01Icon,
  Shield02Icon,
  ShieldEnergyIcon,
  SlidersHorizontalIcon,
  SmartPhone01Icon,
  SparklesIcon,
  Store01Icon,
  Sun02Icon,
  Tick02Icon,
  TickDouble01Icon,
  TrendingUpIcon,
  Upload01Icon,
  UserAdd01Icon,
  UserCheck01Icon,
  UserCircleIcon,
  UserGroupIcon,
  UserIcon,
  ViewIcon,
  ViewOffIcon,
  Wifi01Icon,
  WifiOff01Icon,
  Wrench01Icon,
  ZoomInIcon,
  ZoomOutIcon,
} from "@hugeicons/core-free-icons";

function createHugeIcon(iconData, displayName) {
  const IconWrapper = React.forwardRef(function HugeIcon(
    { className = "", size = 20, strokeWidth = 1.75, color = "currentColor", ...props },
    ref
  ) {
    return (
      <HugeiconsIcon
        ref={ref}
        icon={iconData}
        size={size}
        strokeWidth={strokeWidth}
        color={color}
        className={className}
        {...props}
      />
    );
  });
  IconWrapper.displayName = displayName;
  return IconWrapper;
}

export const AlertCircle = createHugeIcon(AlertCircleIcon, "AlertCircle");
export const AlertTriangle = createHugeIcon(Alert02Icon, "AlertTriangle");
export const ArrowLeft = createHugeIcon(ArrowLeft01Icon, "ArrowLeft");
export const ArrowRight = createHugeIcon(ArrowRight01Icon, "ArrowRight");
export const ArrowUpDown = createHugeIcon(ArrowUpDownIcon, "ArrowUpDown");
export const Ban = createHugeIcon(BanIcon, "Ban");
export const BarChart3 = createHugeIcon(BarChartIcon, "BarChart3");
export const Bell = createHugeIcon(Notification01Icon, "Bell");
export const BookOpen = createHugeIcon(BookOpen01Icon, "BookOpen");
export const Box = createHugeIcon(PackageIcon, "Box");
export const Building2 = createHugeIcon(Building02Icon, "Building2");
export const Calendar = createHugeIcon(Calendar01Icon, "Calendar");
export const Camera = createHugeIcon(Camera01Icon, "Camera");
export const Check = createHugeIcon(Tick02Icon, "Check");
export const CheckCheck = createHugeIcon(TickDouble01Icon, "CheckCheck");
export const CheckCircle2 = createHugeIcon(CheckmarkCircle02Icon, "CheckCircle2");
export const CheckSquare = createHugeIcon(CheckmarkSquare02Icon, "CheckSquare");
export const ChevronDown = createHugeIcon(ArrowDown01Icon, "ChevronDown");
export const ChevronLeft = createHugeIcon(ArrowLeft01Icon, "ChevronLeft");
export const ChevronRight = createHugeIcon(ArrowRight01Icon, "ChevronRight");
export const ClipboardCheck = createHugeIcon(CheckListIcon, "ClipboardCheck");
export const ClipboardList = createHugeIcon(ClipboardIcon, "ClipboardList");
export const Clock = createHugeIcon(Clock01Icon, "Clock");
export const CloudUpload = createHugeIcon(CloudUploadIcon, "CloudUpload");
export const Compass = createHugeIcon(Compass01Icon, "Compass");
export const Copy = createHugeIcon(Copy01Icon, "Copy");
export const CornerDownLeft = createHugeIcon(CornerDownLeftIcon, "CornerDownLeft");
export const Cpu = createHugeIcon(CpuIcon, "Cpu");
export const CreditCard = createHugeIcon(CreditCardIcon, "CreditCard");
export const Crop = createHugeIcon(CropIcon, "Crop");
export const Database = createHugeIcon(Database01Icon, "Database");
export const DollarSign = createHugeIcon(Dollar01Icon, "DollarSign");
export const Download = createHugeIcon(Download01Icon, "Download");
export const Droplet = createHugeIcon(DropletIcon, "Droplet");
export const Edit3 = createHugeIcon(PencilEdit01Icon, "Edit3");
export const ExternalLink = createHugeIcon(LinkSquare02Icon, "ExternalLink");
export const Eye = createHugeIcon(ViewIcon, "Eye");
export const EyeOff = createHugeIcon(ViewOffIcon, "EyeOff");
export const Factory = createHugeIcon(Factory01Icon, "Factory");
export const FileArchive = createHugeIcon(ArchiveIcon, "FileArchive");
export const FileCheck = createHugeIcon(FileValidationIcon, "FileCheck");
export const FileCheck2 = createHugeIcon(FileVerifiedIcon, "FileCheck2");
export const FileCode = createHugeIcon(File01Icon, "FileCode");
export const FileEdit = createHugeIcon(FileEditIcon, "FileEdit");
export const FileSpreadsheet = createHugeIcon(File02Icon, "FileSpreadsheet");
export const FileText = createHugeIcon(File02Icon, "FileText");
export const Filter = createHugeIcon(FilterIcon, "Filter");
export const FolderOpen = createHugeIcon(Folder01Icon, "FolderOpen");
export const Globe = createHugeIcon(Globe02Icon, "Globe");
export const GraduationCap = createHugeIcon(GraduationCapIcon, "GraduationCap");
export const Hash = createHugeIcon(HashtagIcon, "Hash");
export const HeartHandshake = createHugeIcon(HeartHandshakeIcon, "HeartHandshake");
export const HelpCircle = createHugeIcon(HelpCircleIcon, "HelpCircle");
export const History = createHugeIcon(HistoryIcon, "History");
export const Home = createHugeIcon(Home01Icon, "Home");
export const Inbox = createHugeIcon(InboxIcon, "Inbox");
export const Info = createHugeIcon(InformationCircleIcon, "Info");
export const Key = createHugeIcon(Key01Icon, "Key");
export const KeyRound = createHugeIcon(Key01Icon, "KeyRound");
export const Layers = createHugeIcon(Layers01Icon, "Layers");
export const LayoutGrid = createHugeIcon(DashboardSquare01Icon, "LayoutGrid");
export const LifeBuoy = createHugeIcon(LifebuoyIcon, "LifeBuoy");
export const Loader2 = createHugeIcon(Loading03Icon, "Loader2");
export const Lock = createHugeIcon(LockIcon, "Lock");
export const LogOut = createHugeIcon(Logout01Icon, "LogOut");
export const Mail = createHugeIcon(Mail01Icon, "Mail");
export const MapPin = createHugeIcon(Location01Icon, "MapPin");
export const Menu = createHugeIcon(Menu01Icon, "Menu");
export const MessageCircle = createHugeIcon(Message01Icon, "MessageCircle");
export const MessageSquare = createHugeIcon(BubbleChatIcon, "MessageSquare");
export const Moon = createHugeIcon(Moon02Icon, "Moon");
export const MoreHorizontal = createHugeIcon(MoreHorizontalIcon, "MoreHorizontal");
export const MoveVertical = createHugeIcon(DragDropVerticalIcon, "MoveVertical");
export const Package = createHugeIcon(PackageIcon, "Package");
export const PackageCheck = createHugeIcon(PackageDeliveredIcon, "PackageCheck");
export const Palette = createHugeIcon(PaintBoardIcon, "Palette");
export const PauseCircle = createHugeIcon(PauseCircleIcon, "PauseCircle");
export const Phone = createHugeIcon(Call02Icon, "Phone");
export const PlayCircle = createHugeIcon(PlayCircleIcon, "PlayCircle");
export const Plus = createHugeIcon(Add01Icon, "Plus");
export const PlusCircle = createHugeIcon(AddCircleIcon, "PlusCircle");
export const Printer = createHugeIcon(PrinterIcon, "Printer");
export const QrCode = createHugeIcon(QrCodeIcon, "QrCode");
export const Receipt = createHugeIcon(Invoice01Icon, "Receipt");
export const RefreshCw = createHugeIcon(RefreshIcon, "RefreshCw");
export const RotateCcw = createHugeIcon(RotateLeft01Icon, "RotateCcw");
export const RotateCw = createHugeIcon(RotateRight01Icon, "RotateCw");
export const Save = createHugeIcon(FloppyDiskIcon, "Save");
export const Scan = createHugeIcon(ScanIcon, "Scan");
export const Search = createHugeIcon(Search01Icon, "Search");
export const Send = createHugeIcon(SentIcon, "Send");
export const Server = createHugeIcon(ServerStack01Icon, "Server");
export const Settings = createHugeIcon(Settings01Icon, "Settings");
export const Share2 = createHugeIcon(Share01Icon, "Share2");
export const Shield = createHugeIcon(Shield01Icon, "Shield");
export const ShieldAlert = createHugeIcon(ShieldEnergyIcon, "ShieldAlert");
export const ShieldCheck = createHugeIcon(Shield02Icon, "ShieldCheck");
export const Sliders = createHugeIcon(PreferenceHorizontalIcon, "Sliders");
export const SlidersHorizontal = createHugeIcon(SlidersHorizontalIcon, "SlidersHorizontal");
export const Smartphone = createHugeIcon(SmartPhone01Icon, "Smartphone");
export const Sparkles = createHugeIcon(SparklesIcon, "Sparkles");
export const Store = createHugeIcon(Store01Icon, "Store");
export const Sun = createHugeIcon(Sun02Icon, "Sun");
export const Trash2 = createHugeIcon(Delete02Icon, "Trash2");
export const TrendingUp = createHugeIcon(TrendingUpIcon, "TrendingUp");
export const Truck = createHugeIcon(DeliveryTruck01Icon, "Truck");
export const Upload = createHugeIcon(Upload01Icon, "Upload");
export const UploadCloud = createHugeIcon(CloudUploadIcon, "UploadCloud");
export const User = createHugeIcon(UserIcon, "User");
export const UserCheck = createHugeIcon(UserCheck01Icon, "UserCheck");
export const UserCircle2 = createHugeIcon(UserCircleIcon, "UserCircle2");
export const UserPlus = createHugeIcon(UserAdd01Icon, "UserPlus");
export const Users = createHugeIcon(UserGroupIcon, "Users");
export const Wifi = createHugeIcon(Wifi01Icon, "Wifi");
export const WifiOff = createHugeIcon(WifiOff01Icon, "WifiOff");
export const Wrench = createHugeIcon(Wrench01Icon, "Wrench");
export const X = createHugeIcon(Cancel01Icon, "X");
export const XCircle = createHugeIcon(CancelCircleIcon, "XCircle");
export const ZoomIn = createHugeIcon(ZoomInIcon, "ZoomIn");
export const ZoomOut = createHugeIcon(ZoomOutIcon, "ZoomOut");
