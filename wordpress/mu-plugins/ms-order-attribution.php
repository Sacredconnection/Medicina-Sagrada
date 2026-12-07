<?php
/**
 * Plugin Name: Medicina Sagrada — Origem dos pedidos da vitrine
 */
defined( 'ABSPATH' ) || exit;

function ms_attribution_visit( $input ) {
    if ( ! is_array( $input ) ) { return null; }
    $landing = $input['landing'] ?? null;
    if ( ! is_string( $landing ) || strlen( $landing ) > 350 ||
        ! preg_match( '~^https://(?:www\.)?medicinasagrada\.com\.br(/[a-z0-9/_-]*)$~iD', $landing, $match ) ||
        preg_match( '~/(?:account|my-account|minha-conta|checkout|finalizar-compra|order-received|order-pay|lost-password|reset-password|wp-[^/]+|api|diagnostico-api)(?:/|$)|/\d{5}-?\d{3}(?:/|$)~i', $match[1] ) ) {
        return null;
    }
    $start = $input['start'] ?? null;
    if ( ! is_numeric( $start ) ) { return null; }
    $start = (int) floor( $start / 1000 );
    if ( $start < time() - 31 * DAY_IN_SECONDS || $start > time() + 300 ) { return null; }
    $referrer = $input['referrer'] ?? '';
    if ( ! is_string( $referrer ) || strlen( $referrer ) > 255 ||
        ! preg_match( '~^https?://([a-z0-9-]+(?:\.[a-z0-9-]+)+)$~iD', $referrer, $host ) ||
        preg_match( '~(?:^|\.)medicinasagrada\.com\.br$~i', $host[1] ) ) {
        $referrer = '';
    }
    $campaign = array();
    foreach ( array( 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term' ) as $key ) {
        $value = is_array( $input['campaign'] ?? null ) ? ( $input['campaign'][ $key ] ?? null ) : null;
        if ( is_string( $value ) && preg_match( '/^[\p{L}\p{N} ._-]{1,80}$/uD', $value ) && ! preg_match( '/\d{8}/', $value ) ) {
            $campaign[ $key ] = $value;
        }
    }
    return compact( 'landing', 'referrer', 'campaign', 'start' );
}

add_action( 'woocommerce_blocks_loaded', static function () {
    woocommerce_store_api_register_update_callback( array(
        'namespace' => 'ms-order-attribution',
        'callback'  => static function ( $data ) {
            if ( ! ms_cookie_measurement_allowed() ) { return; }
            $session = WC()->session;
            $first = ms_attribution_visit( $data['first'] ?? null );
            $last  = ms_attribution_visit( $data['last'] ?? null );
            if ( ! $session || ! $first || ! $last ) { return; }
            $session->set( 'ms_order_visits', array(
                'first' => $first, 'last' => $last,
                'pages' => min( 10000, max( 1, (int) ( $data['pages'] ?? 1 ) ) ),
                'source_cart' => $session->get_customer_id(),
            ) );
        },
    ) );
} );

function ms_attribution_checkout_visits() {
    if ( ! ms_cookie_measurement_allowed() ) { return null; }
    $session = WC()->session;
    if ( ! $session ) { return null; }
    $visits = $session->get( 'ms_order_visits' );
    // A kit can clone an older session. Use only the snapshot explicitly
    // attached to the cart that produced this checkout.
    if ( ! is_array( $visits ) || $visits['source_cart'] !== $session->get( 'previous_customer_id' ) ) { return null; }
    return $visits;
}

add_action( 'woocommerce_cart_emptied', static function () {
    if ( WC()->session ) { WC()->session->__unset( 'ms_order_visits' ); }
} );

function ms_attribution_source( $visit ) {
    $campaign = $visit['campaign'];
    $host = (string) wp_parse_url( $visit['referrer'], PHP_URL_HOST );
    if ( $campaign ) { return array( 'utm', $campaign['utm_source'] ?? ( $host ?: '(not set)' ), $campaign['utm_medium'] ?? '(not set)' ); }
    if ( ! $host ) { return array( 'typein', '(direct)', '(none)' ); }
    if ( preg_match( '~(?:^|\.)(google\.(?:com(?:\.br)?|pt)|bing\.com|duckduckgo\.com|search\.yahoo\.com|ecosia\.org|brave\.com)$~i', $host, $match ) ) {
        return array( 'organic', preg_replace( '/\..*/', '', str_replace( 'search.yahoo', 'yahoo', $match[1] ) ), 'organic' );
    }
    return array( 'referral', $host, 'referral' );
}

// Runs after WooCommerce's own writer in both classic and block checkout.
add_action( 'woocommerce_order_save_attribution_data', static function ( $order ) {
    $visits = ms_attribution_checkout_visits();
    if ( ! $visits || ! apply_filters( 'wc_order_attribution_allow_tracking', true ) ) { return; }
    $visit = $visits['last'];
    list( $type, $source, $medium ) = ms_attribution_source( $visit );
    $prefix = '_wc_order_attribution_';
    $native = $order->get_meta( $prefix . 'source_type' );
    if ( 'typein' === $type && in_array( $native, array( 'utm', 'organic', 'referral' ), true ) ) {
        // Preserve meaningful attribution already established by WooCommerce.
        $native_host = wp_parse_url( $order->get_meta( $prefix . 'referrer' ), PHP_URL_HOST );
        if ( 'referral' !== $native || ! preg_match( '~(?:^|\.)medicinasagrada\.com\.br$~i', (string) $native_host ) ) { return; }
    }
    $fields = array(
        'source_type' => $type, 'utm_source' => $source, 'utm_medium' => $medium,
        'referrer' => $visit['referrer'], 'session_entry' => $visit['landing'],
        'session_start_time' => gmdate( 'Y-m-d H:i:s', $visit['start'] ),
        'session_pages' => $visits['pages'] + 1,
    );
    foreach ( array( 'utm_campaign', 'utm_content', 'utm_term' ) as $key ) {
        $fields[ $key ] = $visit['campaign'][ $key ] ?? '';
    }
    foreach ( $fields as $key => $value ) { $order->update_meta_data( $prefix . $key, $value ); }
    $order->save_meta_data();
}, 20 );

function ms_attribution_pixel_report( $order ) {
    $visits = ms_attribution_checkout_visits();
    if ( ! $visits ) { return; }
    // The plugin creates this record only when its reporting option is enabled.
    $report = $order->get_meta( 'pys_enrich_data' );
    if ( ! is_array( $report ) || ! $report ) { return; }
    foreach ( array( 'first' => '', 'last' => 'last_' ) as $key => $prefix ) {
        $visit = $visits[ $key ];
        list( $type, $source ) = ms_attribution_source( $visit );
        $pairs = array();
        foreach ( $visit['campaign'] as $name => $value ) { $pairs[] = $name . ':' . $value; }
        $report[ $prefix . 'pys_landing' ] = $visit['landing'];
        $report[ $prefix . 'pys_source' ] = 'typein' === $type ? 'direct' : $source;
        $report[ $prefix . 'pys_utm' ] = implode( '|', $pairs );
    }
    $order->update_meta_data( 'pys_enrich_data', $report );
    $order->save_meta_data();
}
add_action( 'woocommerce_checkout_order_processed', static function ( $id, $data, $order ) { ms_attribution_pixel_report( $order ); }, 20, 3 );
add_action( 'woocommerce_store_api_checkout_order_processed', 'ms_attribution_pixel_report', 20 );
