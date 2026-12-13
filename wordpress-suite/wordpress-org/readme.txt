=== Engellektuel ===
Tags: accessibility, readability, cookie consent
Requires at least: 6.2
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.14.1
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Give visitors reading profiles, display controls, keyboard navigation tools and optional cookie preferences.

== Description ==

The accessibility menu works locally after activation. Visitors can open it with the launcher or Alt + U. Site administrators can configure the language, position and appearance. Attribution links are optional and start off in local mode. Cookie management starts off on a new installation. Enable it separately and configure optional scripts to respect consent choices.

== Installation ==

1. Activate Engellektuel in WordPress.
2. Open Engellektuel > Accessibility to configure the menu. To use the optional hosted service on an HTTPS site, read the connection notice and select Enable free service.
3. To offer cookie choices, open Cookie management, select your privacy notice and enable the feature. Test it as a signed-out visitor.

== External services ==

Engellektüel provides an optional, free hosted service at https://engellektuel.com/. A fresh local installation does not register with the service. Connecting registers the site's origin, a random installation identifier and credential, and the installed plugin version. The server keeps a hash of the credential. While connected, WordPress periodically retrieves the site's active status, appearance settings, menu revision and hashes for the hosted interfaces. The service returns its own branded accessibility menu and, when enabled, cookie interface. Visitors' browsers send the usual HTTP request metadata to the provider, including IP address. In this cloud mode the site's WordPress installation stores consent decisions. Disconnect in the Accessibility settings to request removal of the installation and return to local mode.

Installations previously paired with an Engellektüel member account can also retrieve the services and settings selected for that site. In that mode, configuration requests include the public site identifier, the site origin and request metadata. If enabled, central consent reporting sends visitor decisions and policy identifiers. Optional, separately configured server-side member matching can send a signed-in username.

Service provider: Engellektüel, Aykan İnal. Contact: destek@engellektuel.com.
Privacy information: https://engellektuel.com/?eng_v9=gizlilik-politikasi

== Frequently Asked Questions ==

= Is an account required? =

The local features and the optional free cloud connection work without a member account.

= Who distributes plugin updates? =

This directory edition uses the WordPress plugin update mechanism. Synchronizing a service profile changes the hosted service settings. It does not install a plugin update.

== Changelog ==

= 1.14.1 =
* First directory submission. Includes accessibility profiles, profile explanations, optional cookie preferences and an opt-in cloud connection.

== Credits ==

Includes flag-icons by Panayiotis Lipiridis under the MIT license. License notices are included in the JavaScript files.
