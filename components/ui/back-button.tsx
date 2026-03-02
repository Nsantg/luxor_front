'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function BackButton() {
  const router = useRouter();

  return (
    <Button
      variant="ghost"
      className="absolute top-24 left-8 p-2 text-white hover:text-luxor-accent"
      onClick={() => router.back()}
    >
      <ArrowLeft className="h-6 w-6" />
    </Button>
  );
}