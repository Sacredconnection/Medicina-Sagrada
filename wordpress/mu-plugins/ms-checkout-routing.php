<?php
/**
 * Plugin Name: Medicina Sagrada — Roteamento da vitrine
 * Description: Mantém o checkout nativo e envia a navegação pública à vitrine.
 */

defined( 'ABSPATH' ) || exit;

$ms_routing_host = strtolower( wp_parse_url( 'https://' . ( $_SERVER['HTTP_HOST'] ?? '' ), PHP_URL_HOST ) ?? '' );
if ( ! in_array( $ms_routing_host, array( 'checkout.medicinasagrada.com.br', 'www.checkout.medicinasagrada.com.br' ), true ) ) {
	return;
}

// Rank Math serves XML before WordPress chooses a theme template.
add_action( 'init', static function () {
	$path = wp_parse_url( $_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH );
	if ( in_array( $_SERVER['REQUEST_METHOD'] ?? 'GET', array( 'GET', 'HEAD' ), true )
		&& ( preg_match( '~^/(?:wp-sitemap(?:-[\w-]+)?|sitemap(?:_index)?|[\w-]+-sitemap\d*)\.xml/?$~i', $path )
			|| ( in_array( $path, array( '/', '/index.php' ), true ) && ! empty( $_GET['sitemap'] ) ) ) ) {
		nocache_headers();
		wp_redirect( 'https://medicinasagrada.com.br/sitemap.xml', 301, 'Medicina Sagrada' );
		exit;
	}
}, -1000 );

add_action( 'template_redirect', static function () {
	// REST, wp-admin, login and static assets normally finish before template_redirect.
	if ( is_admin() || wp_doing_ajax() || ( defined( 'REST_REQUEST' ) && REST_REQUEST )
		|| ( defined( 'WC_API_REQUEST' ) && WC_API_REQUEST ) ) {
		return;
	}
	$path = wp_parse_url( $_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH );
	$path = '/' . ltrim( is_string( $path ) ? $path : '/', '/' );
	if ( ! empty( $_GET['wc-ajax'] ) || ! empty( $_GET['wc-api'] ) || ! empty( $_GET['rest_route'] )
		|| preg_match( '~^/(?:wc-api|wc-auth|wp-json)(?:/|$)~i', $path ) ) {
		return;
	}

	$account_endpoint = function_exists( 'is_wc_endpoint_url' ) && is_account_page();
	$reset = $account_endpoint && is_wc_endpoint_url( 'lost-password' )
		&& ( isset( $_REQUEST['key'] ) || isset( $_REQUEST['show-reset-form'] ) || isset( $_POST['wc_reset_password'] ) );
	if ( ( function_exists( 'is_checkout' ) && is_checkout() ) || $reset
		|| ( $account_endpoint && ( is_wc_endpoint_url( 'add-payment-method' ) || is_wc_endpoint_url( 'customer-logout' ) ) ) ) {
		header( 'X-Robots-Tag: noindex, follow', true );
		return;
	}
	if ( ( is_preview() || isset( $_GET['elementor-preview'] ) ) && current_user_can( 'edit_post', get_queried_object_id() ) ) {
		return;
	}

	$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
	$read = in_array( $method, array( 'GET', 'HEAD' ), true );
	// The deployed Node storefront consumes HTML fragments. Never send a theme page
	// for these reads, or cache them as the response for a shopper at the same URL.
	$node = 'GET' === $method && 'node' === strtolower( $_SERVER['HTTP_USER_AGENT'] ?? '' );
	nocache_headers();
	do_action( 'litespeed_control_set_nocache', 'Medicina Sagrada storefront routing' );
	if ( $node && function_exists( 'is_product_category' ) && is_product_category() ) {
		header( 'Content-Type: text/plain; charset=UTF-8' );
		if ( function_exists( 'shoptimizer_product_cat_display_details_meta' ) ) {
			shoptimizer_product_cat_display_details_meta();
		}
		exit;
	}
	if ( $node && function_exists( 'is_product' ) && is_product() && has_term( 'kits', 'product_cat', get_queried_object_id() )
		&& 'publish' === get_post_status() && ! post_password_required() ) {
		header( 'Content-Type: text/plain; charset=UTF-8' );
		the_post(); // Sets up the same WooCommerce product used by the kit plugin.
		ob_start();
		do_action( 'woocommerce_single_product_summary' );
		$summary = ob_get_clean();
		if ( preg_match( '~<form\b[^>]*\bclass="skb-kit-form"[^>]*>.*?</form>~is', $summary, $match ) ) {
			echo $match[0]; // Existing configurator, including the WooCommerce nonce.
		} else {
			printf( '<div class="postid-%d"></div>', get_queried_object_id() );
		}
		exit;
	}
	if ( $node && function_exists( 'is_cart' ) && is_cart() && isset( $_GET['session'], $_GET['_ms_cart'] ) ) {
		// WooCommerce has already imported the Store API session and set its cookie.
		status_header( 204 );
		exit;
	}
	if ( ! $read ) {
		status_header( 405 );
		header( 'Allow: GET, HEAD' );
		exit;
	}

	$public_query = array();
	foreach ( wp_unslash( $_GET ) as $key => $value ) {
		if ( is_string( $value ) && preg_match( '/^(?:utm_[a-z0-9_]+|filter_[a-z0-9_]+|query_type_[a-z0-9_]+|q|page|paged|orderby|min_price|max_price|gclid|fbclid|ref|tab)$/i', $key ) ) {
			$public_query[ $key ] = $value;
		}
	}
	if ( is_search() ) {
		$path = '/busca/';
		$public_query['q'] = get_search_query( false );
	} elseif ( ( function_exists( 'is_shop' ) && is_shop() ) || in_array( untrailingslashit( $path ), array( '/shop', '/loja' ), true ) ) {
		$path = '/busca/';
	} elseif ( is_singular() && ( isset( $_GET['p'] ) || isset( $_GET['page_id'] ) || isset( $_GET['attachment_id'] ) ) ) {
		$path = wp_parse_url( get_permalink(), PHP_URL_PATH ) ?: '/';
	} elseif ( $account_endpoint ) {
		$path = '/account/';
		if ( is_wc_endpoint_url( 'lost-password' ) ) {
			$public_query['tab'] = 'recover';
		} elseif ( is_wc_endpoint_url( 'orders' ) || is_wc_endpoint_url( 'view-order' ) ) {
			$public_query['tab'] = 'orders';
			if ( is_wc_endpoint_url( 'view-order' ) ) {
				$public_query['order'] = absint( get_query_var( 'view-order' ) );
			}
		}
	} elseif ( '/index.php' === $path ) {
		$path = '/';
	}

	$target = 'https://medicinasagrada.com.br' . '/' . ltrim( $path, '/' );
	if ( $public_query ) {
		$target .= '?' . http_build_query( $public_query, '', '&', PHP_QUERY_RFC3986 );
	}
	wp_redirect( $target, 301, 'Medicina Sagrada' );
	exit;
}, -1000 );
