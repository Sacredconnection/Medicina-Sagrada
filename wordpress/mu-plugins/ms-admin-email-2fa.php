<?php
/**
 * Plugin Name: Medicina Sagrada — Segundo fator dos administradores
 * Description: Usa o e-mail como segundo fator padrão para administradores sem método próprio.
 */

defined( 'ABSPATH' ) || exit;

add_filter( 'two_factor_enabled_providers_for_user', static function ( $providers, $user_id ) {
	if ( ! empty( $providers ) ) {
		return $providers;
	}

	$user = get_userdata( $user_id );
	if ( $user && in_array( 'administrator', $user->roles, true ) ) {
		return array( 'Two_Factor_Email' );
	}

	return $providers;
}, 20, 2 );
