<?php
/**
 * QR Code Generator using Google Charts API
 * For production, consider using a PHP QR library like phpqrcode or endroid/qr-code
 */

/**
 * Generate QR code image URL
 * @param string $data Data to encode in QR
 * @param int $size Size of QR code in pixels
 * @return string URL to QR code image
 */
function generateQRCodeURL($data, $size = 300) {
    $encoded_data = urlencode($data);
    return "https://api.qrserver.com/v1/create-qr-code/?size={$size}x{$size}&data={$encoded_data}";
}

/**
 * Generate QR code as base64 image
 * @param string $data Data to encode in QR
 * @param int $size Size of QR code in pixels
 * @return string Base64 encoded image
 */
function generateQRCodeBase64($data, $size = 300) {
    $url = generateQRCodeURL($data, $size);
    $image_data = @file_get_contents($url);
    
    if ($image_data === false) {
        throw new Exception('Failed to generate QR code');
    }
    
    return 'data:image/png;base64,' . base64_encode($image_data);
}

/**
 * Generate ticket data for QR code
 * @param int $id_ticket Ticket ID
 * @param string $codigo_qr QR code string
 * @param array $ticket_info Additional ticket information
 * @return string JSON encoded ticket data
 */
function generateTicketQRData($id_ticket, $codigo_qr, $ticket_info = []) {
    $data = [
        'ticket_id' => $id_ticket,
        'qr_code' => $codigo_qr,
        'timestamp' => time()
    ];
    
    if (!empty($ticket_info)) {
        $data = array_merge($data, $ticket_info);
    }
    
    return json_encode($data);
}
?>
