<?php
/**
 * Plugin Name: Medicina Sagrada — Textos do checkout em português
 */

defined( 'ABSPATH' ) || exit;

add_action( 'wp', static function () {
	if ( ! function_exists( 'is_checkout' ) || ! is_checkout() || 'pt_BR' !== determine_locale() ) {
		return;
	}

	add_filter( 'gettext_shoptimizer', static function ( $translation, $original ) {
		$labels = array(
			'Skip to navigation'    => 'Pular para a navegação',
			'Skip to content'       => 'Pular para o conteúdo',
			'Shipping and Checkout' => 'Entrega e pagamento',
		);
		return $labels[ $original ] ?? $translation;
	}, 20, 2 );

	// Shoptimizer reads the drawer heading from the Customizer without gettext.
	add_filter( 'theme_mod_shoptimizer_cart_title', static function ( $title ) {
		return 'Your Cart' === $title ? 'Seu carrinho' : $title;
	} );

	$translate_title = static function ( $title ) {
		return preg_replace( '/\bCheckout\b/u', 'Finalizar compra', $title );
	};
	add_filter( 'the_title', static function ( $title, $id ) use ( $translate_title ) {
		return (int) $id === wc_get_page_id( 'checkout' ) ? $translate_title( $title ) : $title;
	}, 20, 2 );
	add_filter( 'rank_math/frontend/title', $translate_title, 20 );
	add_filter( 'document_title_parts', static function ( $parts ) use ( $translate_title ) {
		$parts['title'] = $translate_title( $parts['title'] );
		return $parts;
	} );
	add_filter( 'woocommerce_get_breadcrumb', static function ( $crumbs ) use ( $translate_title ) {
		foreach ( $crumbs as &$crumb ) {
			if ( 'Checkout' === $crumb[0] ) {
				$crumb[0] = $translate_title( $crumb[0] );
			}
		}
		return $crumbs;
	} );
	add_filter( 'woocommerce_breadcrumb_defaults', static function ( $defaults ) {
		$defaults['wrap_before'] = str_replace( 'aria-label="Breadcrumb"', 'aria-label="Caminho de navegação"', $defaults['wrap_before'] );
		return $defaults;
	}, 20 );
	add_filter( 'mailchimp_woocommerce_newsletter_field', static function ( $html ) {
		return str_replace( array( 'Assinar nossa newsletter', 'Subscribe to our newsletter' ), 'Receber novidades por e-mail', $html );
	} );
} );
