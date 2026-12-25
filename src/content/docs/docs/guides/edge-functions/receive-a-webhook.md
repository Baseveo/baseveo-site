---
title: "Receive a webhook"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/edge-functions/README.md"
prev: false
next: false
tableOfContents: false
---

A webhook has no key of your project, so its function is `public`. **Check its signature first**: without it, anyone can call the function.

```bash
baseveo functions new payments --access public
```

```json title="baseveo/functions/payments/function.json"
{ "access": "public" }
```

```ts title="baseveo/functions/payments/index.ts"
import Stripe from 'npm:stripe@^23';

const stripe = new Stripe(Deno.env.get('STRIPE_KEY')!);

export default async (request: Request): Promise<Response> => {
  let event;
  try {
    // The signature covers the exact bytes: read the body as text, before parsing it.
    event = await stripe.webhooks.constructEventAsync(
      await request.text(),
      request.headers.get('stripe-signature') ?? '',
      Deno.env.get('STRIPE_WEBHOOK_SECRET')!,
    );
  } catch {
    return new Response('Invalid signature', { status: 400 });
  }
  if (event.type === 'checkout.session.completed') {
    console.log('paid', event.data.object.id);
  }
  return new Response(null, { status: 204 });
};
```

Set `STRIPE_KEY` and `STRIPE_WEBHOOK_SECRET` as [secrets](/docs/guides/edge-functions/keep-a-secret/) before you deploy it. The address to give to the provider is `https://api.example.com/functions/v1/payments`. Providers send the same event again when they get no answer: keep the event's identifier in a table with a unique column, and do nothing the second time. `baseveo functions new` writes an example that checks a signature without any package.
