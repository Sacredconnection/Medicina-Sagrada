<?php
// Exercise the Woo session and both order writers without a customer or payment.
define( 'ABSPATH', __DIR__ );
define( 'DAY_IN_SECONDS', 86400 );
$hooks = array();
function add_action( $hook, $fn ) { global $hooks; $hooks[ $hook ] = $fn; }
require dirname( __DIR__ ) . '/wordpress/mu-plugins/ms-cookie-consent.php';
$_COOKIE['ms_cookie_preferences'] = 'v1.10';
function wp_parse_url( $url, $part ) { return parse_url( $url, $part ); }
function apply_filters( $name, $value ) { return $value; }
function woocommerce_store_api_register_update_callback( $entry ) { global $extension; $extension = $entry['callback']; }
function WC() { global $woo; return $woo; }
function check( $condition, $message ) { if ( ! $condition ) { throw new RuntimeException( $message ); } }
$woo = (object) array( 'session' => new class {
    public $data = array();
    function get_customer_id() { return 'fixture-cart'; }
    function get( $key ) { return $this->data[ $key ] ?? null; }
    function set( $key, $value ) { $this->data[ $key ] = $value; }
    function __unset( $key ) { unset( $this->data[ $key ] ); }
} );
class AttributionOrderFixture {
    public $meta = array( 'pys_enrich_data' => array( 'pys_browser_time' => 'local' ) );
    function get_meta( $key ) { return $this->meta[ $key ] ?? ''; }
    function update_meta_data( $key, $value ) { $this->meta[ $key ] = $value; }
    function save_meta_data() {}
}
require dirname( __DIR__ ) . '/wordpress/mu-plugins/ms-order-attribution.php';
$hooks['woocommerce_blocks_loaded']();
$base = array( 'landing' => 'https://medicinasagrada.com.br/product/sananga/', 'referrer' => '', 'start' => time() * 1000, 'campaign' => array() );
foreach ( array(
    array( 'classic', 'utm', 'instagram', array( 'utm_source' => 'instagram', 'utm_medium' => 'social', 'utm_campaign' => 'dezembro' ), '' ),
    array( 'blocks', 'organic', 'bing', array(), 'https://www.bing.com' ),
    array( 'classic', 'typein', '(direct)', array(), '' ),
    array( 'blocks', 'referral', 'jornal.example', array(), 'https://jornal.example' ),
) as list( $mode, $type, $source, $campaign, $referrer ) ) {
    $last = array_merge( $base, compact( 'campaign', 'referrer' ) );
    $first = array_merge( $base, array( 'landing' => 'https://medicinasagrada.com.br/', 'campaign' => array( 'utm_source' => 'newsletter' ) ) );
    $extension( array( 'first' => $first, 'last' => $last, 'pages' => 3 ) );
    $woo->session->set( 'previous_customer_id', 'fixture-cart' );
    $order = new AttributionOrderFixture();
    $hooks['woocommerce_order_save_attribution_data']( $order );
    if ( 'classic' === $mode ) { $hooks['woocommerce_checkout_order_processed']( 0, array(), $order ); }
    else { $hooks['woocommerce_store_api_checkout_order_processed']( $order ); }
    check( $order->get_meta( '_wc_order_attribution_source_type' ) === $type, 'Tipo incorreto' );
    check( $order->get_meta( '_wc_order_attribution_utm_source' ) === $source, 'Origem incorreta' );
    $report = $order->get_meta( 'pys_enrich_data' );
    check( $report['pys_source'] === 'newsletter' && $report['pys_landing'] === $first['landing'], 'Primeira visita incorreta' );
    check( $report['last_pys_source'] === ( 'typein' === $type ? 'direct' : $source ) && $report['last_pys_landing'] === $last['landing'], 'Ultima visita incorreta' );
    if ( $campaign ) { check( strpos( $report['last_pys_utm'], 'utm_campaign:dezembro' ) !== false, 'Campanha ausente' ); }
    check( $report['pys_browser_time'] === 'local', 'Dados do plugin sobrescritos' );
}
$woo->session->set( 'previous_customer_id', 'unrelated' );
check( ms_attribution_checkout_visits() === null, 'Sacola alheia' );
$woo->session->set( 'previous_customer_id', 'fixture-cart' );
$_COOKIE['ms_cookie_preferences'] = 'v1.01';
check( ms_attribution_checkout_visits() === null, 'Publicidade autorizou a medição' );
unset( $_COOKIE['ms_cookie_preferences'] );
check( ms_attribution_checkout_visits() === null, 'Sem escolha permitiu a medição' );
check( ms_attribution_visit( array_merge( $base, array( 'landing' => 'https://medicinasagrada.com.br/checkout/?session=private' ) ) ) === null, 'Checkout privado aceito' );
$hooks['woocommerce_cart_emptied']();
check( ! $woo->session->get( 'ms_order_visits' ), 'Atribuicao da sacola vazia' );
echo "OK - campanha, organico, direto, referencia, dois relatorios e isolamento de sacolas\n";
