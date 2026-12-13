=== Engellektuel ===
Tags: accessibility, cookie preferences, readability
Requires at least: 6.2
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.14.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Add reading profiles, display controls, a page navigator and cookie preferences to your WordPress site.

== Description ==

Open Engellektuel in WordPress admin to configure the menu and cookie settings separately. Visitors can press Alt + U to open the menu. The plugin does not guarantee accessibility or legal compliance. Optional scripts must be configured to respect consent choices.

The default installation loads the interface locally. Website credits and guide links are off by default. The plugin saves preferences in the browser and can record consent decisions on your site. Deleting the plugin retains its settings and records.

== Installation ==

1. Install the ZIP in Plugins and activate Engellektuel.
2. Open Engellektuel and review the two panels. Set your privacy policy URL.
3. Visit the site while logged out and verify keyboard navigation and consent choices. Do not install a second script.

== External services ==

Optional cloud service: activate only after reading the notice on the Accessibility page. HTTPS is required. The site sends its origin and a random installation credential to https://engellektuel.com/ for registration and hourly profile updates. The provider stores the origin, installation ID, credential hash, last sync time and appearance profile. Visitors request branded scripts and expose their IP and browser metadata. The new service does not receive consent decisions. Local mode stops sync and requests deletion of the installation. Purge page caches on mode changes. Disconnect before uninstalling. Previously paired account installations use a separate protocol described below.

A previously connected installation can use Engellektuel for site configuration, connection status and consent reporting. It sends the public site identifier, site origin and request metadata including IP address to https://engellektuel.com/ when visitors load a connected page. When enabled, consent reporting sends decisions and policy identifiers. Separately configured server-side member matching can transmit a signed-in username. Check your service agreement and privacy notice before enabling a connection.

== Frequently Asked Questions ==

= Is an account required? =

No. The menu and local preference controls work without an account.

Direct distribution only. Connected sites send plugin and cached menu versions on sync. The WordPress updater offers the customer ZIP bundled with the central service. An administrator can install it through WordPress. Local-only sites do not contact the service.

== Changelog ==

= 1.14.0 =
* Add version notifications, manual checks and verified package downloads for connected installations.
* Sync Turkish menu text from the central dashboard.

= 1.13.1 =
* Show last successful sync, next scheduled sync, failed requests and local mode reasons. Clarify partial consent records.

= 1.13.0 =
* Cookie management starts off unless already saved. Enable under Cookie management. Connected sites also need cookies enabled in the service.
* Removed the setup code form. Existing connections can still be disconnected. Hosted settings and reporting use the service. Interface scripts remain local.

= 1.12.9 =
* Cache aggregate counts, share pagination logic for reports and CSV exports, and check both consent tables on upgrade.

= 1.12.8 =
* Improve input validation, database queries and CSV output.

= 1.12.7 =
* Load interface scripts locally and make attribution links optional.
* Temporarily hide the cookie banner while the accessibility menu is open.

== Credits ==

flag-icons by Panayiotis Lipiridis, MIT. License notices are included in the JavaScript files.
