<?php
/**
 * Plugin Name: Medicina Sagrada — Identidade visual do checkout
 * Description: Aplica a marca e a tipografia da vitrine ao checkout WooCommerce.
 */

defined( 'ABSPATH' ) || exit;

add_action( 'wp', static function () {
	if ( ! function_exists( 'is_checkout' ) || ! is_checkout() ) {
		return;
	}

	add_filter( 'body_class', static function ( $classes ) {
		$classes[] = 'ms-checkout';
		return $classes;
	} );

	add_filter( 'get_custom_logo', static function ( $logo ) {
		if ( ! doing_action( 'shoptimizer_header' ) ) {
			return $logo;
		}
		return '<a class="custom-logo-link" href="https://medicinasagrada.com.br/" rel="home"><img class="custom-logo" src="https://medicinasagrada.com.br/assets/logo/medicina-sagrada-logo-01.svg" alt="Medicina Sagrada — início" width="172" height="44"></a>';
	} );

	add_action( 'wp_enqueue_scripts', static function () {
		wp_enqueue_style( 'ms-checkout-proxima-nova', 'https://use.typekit.net/vjh7vll.css', array(), null );
		wp_add_inline_style( 'ms-checkout-proxima-nova', <<<'CSS'
body.ms-checkout {
	--ms-font: "proxima-nova", "Segoe UI", "Avenir Next", Arial, sans-serif;
	--ms-forest: #1a4020;
	font-family: var(--ms-font);
}
body.ms-checkout :is(h1, h2, h3, h4, h5, h6, p, label, input, select, textarea, button, legend, table, th, td, .button, .select2-container, .woocommerce-error, .woocommerce-info, .woocommerce-message) {
	font-family: var(--ms-font) !important;
}
body.ms-checkout #masthead.site-header {
	background: #fff;
	border: 0;
	border-bottom: 4px solid var(--ms-forest);
	box-shadow: 0 6px 12px -6px rgba(11, 38, 29, .28);
}
body.ms-checkout #masthead .main-header {
	box-sizing: border-box;
	display: grid;
	grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
	align-items: center;
	width: min(calc(100% - 2 * clamp(1rem, 2.5vw, 2rem)), 80rem);
	max-width: none;
	min-height: 76px;
	height: auto;
	margin: 0 auto;
	padding: 0;
	background: transparent;
}
body.ms-checkout #masthead .main-header::before,
body.ms-checkout #masthead .main-header::after {
	display: none;
}
body.ms-checkout #masthead .site-branding {
	grid-area: 1 / 1;
	justify-self: start;
	display: flex;
	align-items: center;
	width: auto;
	height: auto;
	margin: 0;
	padding: 0;
}
body.ms-checkout #masthead .custom-logo-link {
	display: inline-flex;
	align-items: center;
	min-height: 44px;
	margin: 0;
}
body.ms-checkout #masthead .custom-logo-link img {
	display: block;
	width: clamp(9rem, 11vw, 10.75rem);
	height: auto;
	max-width: none;
	max-height: none;
	margin: 0;
}
body.ms-checkout #masthead h1 {
	grid-area: 1 / 2;
	position: static;
	transform: none;
	margin: 0;
	color: var(--ms-forest);
	font-size: 1rem;
	font-weight: 600;
	letter-spacing: .04em;
	line-height: 1.2;
}
@media (max-width: 1000px) {
	body.ms-checkout #masthead .main-header { min-height: 72px; }
	body.ms-checkout #masthead .site-branding { grid-column: 2; justify-self: center; }
	body.ms-checkout #masthead .custom-logo-link img { width: clamp(6.5rem, 30vw, 9rem); }
	body.ms-checkout #masthead h1 { grid-column: 3; justify-self: end; font-size: .875rem; }
}
CSS
		);
	}, 100 );
} );
