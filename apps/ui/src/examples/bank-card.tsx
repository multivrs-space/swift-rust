import { BankCard } from "@/components/ui/bank-card";

export default function Example() {
  return (
    <BankCard
      bank="Harbour Bank"
      last4="4182"
      holder="Ada Okafor"
      expires="08/29"
      faceClassName="bg-emerald-900 text-emerald-50"
      back={
        <>
          <p>Lost it? Call us on 0800 555 0142, day or night.</p>
          <p className="mt-2 opacity-75">This card belongs to Harbour Bank.</p>
        </>
      }
    />
  );
}
