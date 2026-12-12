import { sql } from "drizzle-orm";
import { index, integer, primaryKey, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const hubSites = sqliteTable("hub_sites", {
  key: text("site_key").primaryKey(),
  ownerId: text("owner_id").notNull(),
  origin: text("origin").notNull(),
  siteName: text("site_name").notNull().default(""),
  installMethod: text("install_method", {enum: ["manual", "wordpress"]}).notNull().default("manual"),
  removedAt: text("removed_at"),
  policyVersion: text("policy_version").notNull(),
  privacyUrl: text("privacy_url").notNull(),
  rateSecret: text("rate_secret").notNull(),
  createdAt: text("created_at").notNull(),
  connectedAt: text("connected_at"),
  serviceMode: text("service_mode", {enum:["both", "accessibility", "cookies"]}).notNull().default("both"),
  memberKeyHash: text("member_key_hash"),
  launcherIcon: text("launcher_icon", { enum: ["person", "brand", "eye"] }).notNull().default("person"),
}, (t) => [
  uniqueIndex("hub_sites_active_owner_origin").on(t.ownerId, t.origin).where(sql`${t.removedAt} is null`),
]);

export const hubPolicies = sqliteTable("hub_policies", {
  siteKey: text("site_key").notNull().references(() => hubSites.key),
  policyVersion: text("policy_version").notNull(),
  privacyUrl: text("privacy_url").notNull(),
  createdAt: text("created_at").notNull(),
}, (t) => [primaryKey({ columns: [t.siteKey, t.policyVersion] })]);

export const hubEvents = sqliteTable("hub_events", {
  sequence: integer("sequence").primaryKey({ autoIncrement: true }),
  siteKey: text("site_key").notNull().references(() => hubSites.key),
  eventId: text("event_id").notNull(),
  receiptId: text("receipt_id").notNull(),
  policyVersion: text("policy_version").notNull(),
  action: text("action").notNull(),
  analytics: integer("analytics").notNull(),
  marketing: integer("marketing").notNull(),
  recordedAt: text("recorded_at").notNull(),
  functional: integer("functional").notNull().default(0),
  performance: integer("performance").notNull().default(0),
  username: text("username"),
}, (t) => [
  uniqueIndex("hub_event_once").on(t.siteKey, t.eventId),
  index("hub_event_latest_receipt").on(t.siteKey, t.policyVersion, t.receiptId, t.sequence),
  index("hub_event_site_sequence").on(t.siteKey, t.sequence),
  index("hub_event_site_date").on(t.siteKey, t.recordedAt),
]);

export const hubLimits = sqliteTable("hub_limits", {
  bucket: text("bucket").primaryKey(),
  hits: integer("hits").notNull(),
  expiresAt: integer("expires_at").notNull(),
}, (t) => [index("hub_limit_expiry").on(t.expiresAt)]);

export const hubSiteRemovals = sqliteTable("hub_site_removals", {
  siteKey: text("site_key").primaryKey().references(() => hubSites.key),
  ownerId: text("owner_id").notNull(),
  ownerEmail: text("owner_email").notNull(),
  siteName: text("site_name").notNull(),
  origin: text("origin").notNull(),
  serviceMode: text("service_mode").notNull(),
  siteCreatedAt: text("site_created_at").notNull(),
  removedAt: text("removed_at").notNull(),
  reason: text("reason", {enum:["slow", "alternative", "dislike", "other"]}).notNull(),
  note: text("note").notNull(),
  sentAt: text("sent_at"),
  mailClaim: text("mail_claim"),
  mailClaimedAt: integer("mail_claimed_at"),
}, (t) => [index("hub_site_removals_pending").on(t.sentAt, t.removedAt)]);

export const hubAccounts = sqliteTable("hub_accounts", {
  ownerId: text("owner_id").primaryKey(),
  email: text("email").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  birthDate: text("birth_date").notNull(),
  gender: text("gender").notNull(),
  accountType: text("account_type").notNull(),
  companyName: text("company_name").notNull(),
  phone: text("phone").notNull(),
  passwordHash: text("password_hash").notNull(),
  authVersion: integer("auth_version").notNull().default(1),
  revision: integer("revision").notNull().default(1),
}, (t) => [uniqueIndex("hub_account_email").on(t.email)]);

export const hubSessions = sqliteTable("hub_sessions", {
  sessionHash: text("session_hash").primaryKey(),
  ownerId: text("owner_id").notNull().references(() => hubAccounts.ownerId),
  authVersion: integer("auth_version").notNull(),
  expiresAt: integer("expires_at").notNull(),
}, (t) => [
  index("hub_session_expiry").on(t.expiresAt),
  index("hub_session_owner").on(t.ownerId),
]);

export const hubSignupNotifications = sqliteTable("hub_signup_notifications", {
  ownerId: text("owner_id").primaryKey().references(() => hubAccounts.ownerId),
  siteKey: text("site_key").notNull().references(() => hubSites.key),
  createdAt: text("created_at").notNull(),
  sentAt: text("sent_at"),
  mailClaim: text("mail_claim"),
  mailClaimedAt: integer("mail_claimed_at"),
});

export const hubPasswordResets = sqliteTable("hub_password_resets", {
  requestId: text("request_id").primaryKey(),
  ownerId: text("owner_id").notNull().references(() => hubAccounts.ownerId),
  authVersion: integer("auth_version").notNull(),
  lang: text("lang").notNull(),
  expiresAt: integer("expires_at").notNull(),
  tokenHash: text("token_hash"),
  sentAt: text("sent_at"),
  mailClaim: text("mail_claim"),
  mailClaimedAt: integer("mail_claimed_at"),
}, (t) => [
  uniqueIndex("hub_password_reset_verifier").on(t.tokenHash),
  index("hub_password_reset_expiry").on(t.expiresAt),
]);


export const hubSiteOwnerMail = sqliteTable("hub_site_owner_mail", {
  siteKey: text("site_key").primaryKey().references(() => hubSites.key),
  occasion: text("occasion").notNull(),
  lang: text("lang").notNull(),
  createdAt: text("created_at").notNull(),
  sentAt: text("sent_at"),
  mailClaim: text("mail_claim"),
  mailClaimedAt: integer("mail_claimed_at"),
}, (t) => [index("hub_site_owner_mail_pending").on(t.sentAt, t.createdAt)]);
