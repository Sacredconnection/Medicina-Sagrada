<?php
/**
 * Plugin Name: Medicina Sagrada — Privacidade de usuários na API
 * Description: Exige autenticação para consultar usuários pela API REST do WordPress.
 */

defined( 'ABSPATH' ) || exit;

add_filter( 'rest_pre_dispatch', static function ( $result, $server, $request ) {
	if ( ! preg_match( '~^/wp/v2/users(?:/|$)~i', $request->get_route() ) ) {
		return $result;
	}

	do_action( 'litespeed_control_set_nocache', 'REST de usuários' );
	if ( is_user_logged_in() ) {
		return $result;
	}

	return new WP_Error(
		'ms_rest_login_required',
		'É necessário entrar para consultar usuários.',
		array( 'status' => 401 )
	);
}, PHP_INT_MAX, 3 );
