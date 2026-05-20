<?php

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;

class SubscriptionController
{
    public function status(Request $request, Response $response): Response
    {
        // Mock current user subscription
        return $response->json([
            'plan' => 'Pro',
            'status' => 'active',
            'next_billing_date' => '2026-03-24',
            'usage' => [
                'api_calls' => 1450,
                'limit' => 5000
            ]
        ]);
    }

    public function create(Request $request, Response $response): Response
    {
        $data = $request->all();

        if (empty($data['plan_id'])) {
            return $response->json(['error' => 'Plan ID is required'], 400);
        }

        // Mock payment gateway integration (e.g. Stripe checkout session creation)
        $checkoutUrl = 'https://checkout.stripe.com/c/pay/cs_test_mock123';

        return $response->json([
            'message' => 'Subscription initiated',
            'checkout_url' => $checkoutUrl
        ]);
    }
}
