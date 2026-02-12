<?php
require_once 'lib/qr_generator.php';

if (isset($_GET['data'])) {
    $data = $_GET['data'];
    $url = generateQRCodeURL($data);
    header("Location: $url");
    exit;
}
