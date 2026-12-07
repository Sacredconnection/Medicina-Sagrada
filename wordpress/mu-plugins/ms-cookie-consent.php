<?php
/**
 * Plugin Name: Medicina Sagrada — Preferências de cookies
 */
defined( 'ABSPATH' ) || exit;

function ms_cookie_choice() {
    $value = $_COOKIE['ms_cookie_preferences'] ?? '';
    return is_string( $value ) && preg_match( '/^v1\.[01][01]$/D', $value ) ? $value : 'v1.00';
}

// The storefront sends only the consent cookie with its Store API attribution request.
function ms_cookie_measurement_allowed() {
    return '1' === ms_cookie_choice()[3];
}

// Scope per-request decisions to the shopper. Leave administration, scheduled
// jobs and gateway callbacks on their normal plugin configuration.
function ms_cookie_shopper_request() {
    if ( 'cli' === PHP_SAPI || ( defined( 'DOING_CRON' ) && DOING_CRON ) ) { return false; }
    $path = parse_url( $_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH );
    if ( ! is_string( $path ) || isset( $_GET['wc-api'] ) || preg_match( '~^/wc-api(?:/|$)~i', $path ) ) { return false; }
    if ( isset( $_GET['wc-ajax'] ) ) { return true; }
    if ( isset( $_GET['rest_route'] ) && is_string( $_GET['rest_route'] ) ) {
        return strpos( $_GET['rest_route'], '/wc/store/' ) === 0;
    }
    return ! preg_match( '~^/(?:wp-admin/(?!admin-ajax\.php)|wp-json/(?!wc/store/)|wp-cron\.php)~i', $path );
}

if ( ms_cookie_shopper_request() ) {
    $measure = ms_cookie_measurement_allowed();
    $ads = '1' === ms_cookie_choice()[4];
    if ( ! $measure ) {
        add_filter( 'wc_order_attribution_allow_tracking', '__return_false', PHP_INT_MAX );
        add_filter( 'pre_option_woocommerce_feature_order_attribution_enabled', static function () { return 'no'; } );
    }
    if ( ! $measure || ! $ads ) {
        // These containers send both measurement and advertising events. This
        // filters loading for this request, without editing plugin activation.
        add_filter( 'option_active_plugins', static function ( $plugins ) use ( $measure ) {
            $omit = array(
                'gtm-kit/gtm-kit.php',
                'duracelltomi-google-tag-manager/duracelltomi-google-tag-manager-for-wordpress.php',
                'woocommerce-google-adwords-conversion-tracking-tag/wgact.php',
            );
            if ( ! $measure ) { $omit[] = 'pixelyoursite/facebook-pixel-master.php'; }
            return array_values( array_diff( $plugins, $omit ) );
        } );
        // Keep the consented first/last visit report while suppressing pixels.
        foreach ( array( 'pys_disable_by_gdpr', 'pys_disable_all_cookie', 'pys_disable_server_event_filter', 'pys_skip_session' ) as $filter ) {
            add_filter( $filter, '__return_true', PHP_INT_MAX );
        }
        add_filter( 'mailchimp_add_inline_footer_script', '__return_false', PHP_INT_MAX );
        add_filter( 'mailchimp_allowed_to_use_cookie', '__return_false', PHP_INT_MAX );
        add_filter( 'mailchimp_woocommerce_track_on_next_page_load', '__return_false', PHP_INT_MAX );
        add_action( 'wp_enqueue_scripts', static function () {
            foreach ( array( 'mailchimp-woocommerce', 'mailchimp-woocommerce-pixel-tracking', 'mailchimp-woocommerce-pixel-tracking-blocks', 'pys' ) as $handle ) {
                wp_dequeue_script( $handle );
            }
        }, PHP_INT_MAX );
    }
}

add_action( 'wp', static function () {
    if ( ! function_exists( 'is_checkout' ) || ! is_checkout() ) { return; }
    if ( ! ms_cookie_measurement_allowed() && WC()->session && WC()->session->get( 'ms_order_visits' ) ) {
        WC()->session->__unset( 'ms_order_visits' );
    }
    nocache_headers();
    do_action( 'litespeed_control_set_nocache', 'Preferências individuais do checkout' );
    $panel = static function () {
        static $rendered = false;
        if ( ! $rendered ) {
            echo '<div data-ms-cookie-panel="" data-checkout=""></div>';
            $rendered = true;
        }
    };
    add_action( 'woocommerce_before_checkout_form', $panel, 1 );
    add_action( 'wp_footer', static function () use ( $panel ) {
        $panel();
        echo '<nav aria-label="Privacidade no checkout" class="ms-cookie-links"><a href="https://medicinasagrada.com.br/politica-de-cookies/" target="_blank" rel="noopener">Política de Cookies</a> <button type="button" data-ms-cookie-settings="">Preferências de cookies</button></nav>';
    }, 5 );
    add_action( 'wp_enqueue_scripts', static function () {
        wp_enqueue_script( 'ms-cookie-preferences', 'https://medicinasagrada.com.br/assets/consent/preferences-v1.js', array(), null, true );
        wp_register_style( 'ms-cookie-preferences', false );
        wp_enqueue_style( 'ms-cookie-preferences' );
        wp_add_inline_style( 'ms-cookie-preferences', '.measurement-consent,.ms-cookie-links{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:.75rem;padding:1rem;background:#f4f6f1;color:#1a4020}.measurement-consent[hidden],.measurement-consent [hidden]{display:none}.measurement-consent p{margin:0}.measurement-consent button,.ms-cookie-links button{background:white;color:#1a4020;border:1px solid currentColor;border-radius:.4rem;min-height:44px;padding:.4rem 1rem}.measurement-consent fieldset{min-width:0}.measurement-consent label{display:block}.measurement-consent a,.ms-cookie-links a{text-decoration:underline}' );
    } );
} );
