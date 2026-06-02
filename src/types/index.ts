export interface Settings {
  id?: string;
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPass: string;
  smtpFrom: string;
  smtpFromName: string;
  batchSize: number;
  delayMs: number;
  unsubscribeUrl: string;
}

export type BlockType =
  | "text"
  | "heading"
  | "quote"
  | "list"
  | "image"
  | "image-caption"
  | "video"
  | "button"
  | "button-group"
  | "divider"
  | "spacer"
  | "columns"
  | "columns3"
  | "columns4"
  | "section"
  | "social"
  | "hero"
  | "feature"
  | "card"
  | "testimonial"
  | "callout"
  | "stats"
  | "coupon"
  | "countdown"
  | "progress"
  | "table"
  | "html"
  | "badge"
  | "emailheader"
  | "emailfooter"
  | "free-image";

export interface BlockStyles {
  paddingTop?: number;
  paddingRight?: number;
  paddingBottom?: number;
  paddingLeft?: number;
  fontSize?: number;
  fontWeight?: number | string;
  color?: string;
  background?: string;
  wrapperBackground?: string;
  textAlign?: "left" | "center" | "right";
  lineHeight?: number;
  borderRadius?: number;
  border?: string;
  borderWidth?: number;
  borderStyle?: string;
  borderColor?: string;
  borderLeftColor?: string;
  borderLeftWidth?: number;
  height?: number;
  accentColor?: string;
  gradientStart?: string;
  gradientEnd?: string;
  gradientDir?: string;
  maxWidth?: number;
  gap?: number;
  opacity?: number;
}

export interface SocialLink {
  label: string;
  url: string;
  icon: string;
}

export interface TableRow {
  cells: string[];
  isHeader?: boolean;
}

export interface ButtonItem {
  label: string;
  href: string;
  background?: string;
  color?: string;
  border?: string;
  borderRadius?: number;
}

export interface StatItem {
  value: string;
  label: string;
}

export interface EmailBlock {
  id: string;
  type: BlockType;
  // common
  content?: string;
  href?: string;
  styles?: BlockStyles;
  // image / media
  src?: string;
  alt?: string;
  width?: number;
  caption?: string;
  videoUrl?: string;
  // heading
  level?: 1 | 2 | 3 | 4;
  // list
  listType?: "bullet" | "numbered" | "check";
  items?: string[];
  // columns
  columns?: EmailBlock[][];
  // social
  socialLinks?: SocialLink[];
  // table
  tableRows?: TableRow[];
  // button-group
  buttons?: ButtonItem[];
  // hero
  heroSubtext?: string;
  heroButtonLabel?: string;
  heroButtonHref?: string;
  heroButtonBg?: string;
  // feature
  featureIcon?: string;
  // testimonial
  author?: string;
  authorRole?: string;
  avatarUrl?: string;
  // callout
  calloutIcon?: string;
  // stats
  stats?: StatItem[];
  // coupon
  couponCode?: string;
  couponExpiry?: string;
  couponDiscount?: string;
  // countdown
  countdownTarget?: string;
  // progress
  progressValue?: number;
  progressLabel?: string;
  // badge
  badgeColor?: string;
  // html
  rawHtml?: string;
  // emailheader
  logoUrl?: string;
  companyName?: string;
  // emailfooter
  address?: string;
  unsubscribeUrl?: string;
  // free-image (Canva-like absolute positioning)
  freeX?: number;
  freeY?: number;
  freeWidth?: number;
  freeHeight?: number;
  freeRotation?: number;
  freeOpacity?: number;
}

export interface Template {
  id: string;
  userId: string;
  name: string;
  subject: string;
  previewText: string;
  blocks: EmailBlock[];
  html: string;
  thumbnail: string;
  createdAt: string;
  updatedAt: string;
}

export interface Contact {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  company: string;
  tags: string[];
  unsubscribed: boolean;
  bounced: boolean;
  listId: string;
  createdAt: string;
}

export interface ContactList {
  id: string;
  name: string;
  _count?: { contacts: number };
  createdAt: string;
}

export interface Campaign {
  id: string;
  userId: string;
  templateId?: string;
  listId?: string;
  name: string;
  subject: string;
  previewText: string;
  fromName: string;
  fromEmail: string;
  status: "draft" | "scheduled" | "sending" | "sent" | "failed";
  scheduledAt?: string;
  sentAt?: string;
  totalRecipients: number;
  sentCount: number;
  failedCount: number;
  openCount: number;
  template?: Template;
  list?: ContactList;
  createdAt: string;
  updatedAt: string;
}

export interface EmailLog {
  id: string;
  campaignId: string;
  contactId?: string;
  email: string;
  status: "pending" | "sent" | "failed" | "opened";
  messageId: string;
  error: string;
  trackingId: string;
  openedAt?: string;
  sentAt?: string;
  failedAt?: string;
  retryCount: number;
  createdAt: string;
}

export interface Asset {
  id: string;
  userId: string;
  name: string;
  url: string;
  type: string;
  size: number;
  mimeType: string;
  createdAt: string;
}

export interface DashboardStats {
  totalCampaigns: number;
  totalContacts: number;
  totalSent: number;
  totalFailed: number;
  openRate: number;
  recentCampaigns: Campaign[];
}
