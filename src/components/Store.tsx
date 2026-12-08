"use client";

import { OrderChat } from "./Visuals";
import Button from "./Button";
import { RevealLines, FadeUp } from "./Reveal";
import { products, formatRand } from "@/lib/products";
import { ProductBody, Price, cardCls } from "./ProductCard";
import { waLink } from "@/lib/site";

export default function Store() {
  return (
    <section id="store" className="mx-auto max-w-[1280px] px-5 pt-32 md:px-8 md:pt-40">
      <div className="panel grid items-center overflow-hidden lg:grid-cols-12">
        <div className="p-8 md:p-12 lg:col-span-7">
          <p className="eyebrow">Tech2Buddy Store</p>
          <h2 className="h-section mt-4">
            <RevealLines lines={["The tech your", <span key="2" className="text-muted">team runs on.</span>]} />
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">
            Chargers, power, audio and accessories, tested and fairly priced. Supplying an office? We do bulk orders with proper invoices.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href={waLink("Hi Tech2Buddy, I'd like to order from the store.")} size="lg" pulse>
              Order on WhatsApp
            </Button>
            <Button href={waLink("Hi Tech2Buddy, I'd like a quote for a bulk order.")} variant="light" size="lg" arrow>
              Request a bulk quote
            </Button>
          </div>
        </div>
        <div className="relative h-[440px] px-6 pb-6 lg:col-span-5 lg:h-[520px] lg:py-8 lg:pl-0 lg:pr-10">
          <OrderChat className="mx-auto max-w-[380px]" />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {products.map((p, i) => (
          <FadeUp key={p.code} delay={(i % 3) * 0.06} className="h-full">
            <a
              href={waLink(`Hi Tech2Buddy, I'd like to order ${p.name} (${p.code}) for ${formatRand(p.price)}.`)}
              target="_blank"
              rel="noreferrer"
              className={cardCls}
            >
              <ProductBody p={p} />
              <div className="mt-auto flex items-center justify-between pt-3 sm:pt-8">
                <Price p={p} />
                <span className="text-[13px] font-medium text-blue sm:text-[15px]">
                  Order <span className="inline-block transition-transform group-hover:translate-x-0.5">→</span>
                </span>
              </div>
            </a>
          </FadeUp>
        ))}
      </div>

      <FadeUp className="mt-12 flex flex-col items-center gap-3 text-center">
        <Button href="/store/shop" variant="dark" size="lg" arrow>
          View Store
        </Button>
        <p className="text-[14px] text-muted">The full range, with filters and one basket for your whole order.</p>
      </FadeUp>
    </section>
  );
}
