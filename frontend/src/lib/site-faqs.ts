import type { ToolFaq } from '@/lib/tools-config';

export const generalFaqs: ToolFaq[] = [
  {
    question: 'Is WebPulses AI free?',
    answer: 'Yes. Every tool is free to use with no signup, no account, and no usage limits for normal use.',
  },
  {
    question: 'Do I need to create an account?',
    answer: 'No. Open any tool and use it straight away — there are no accounts.',
  },
  {
    question: 'Are my images uploaded anywhere?',
    answer:
      'No. Image tools (compress, resize, convert) run entirely in your browser, so your files never leave your device.',
  },
  {
    question: 'What happens to the URLs I check?',
    answer:
      'Website tools send the URL or domain to our API, which checks the public site and returns the result. We do not store your results.',
  },
  {
    question: 'Why is the first check sometimes slow?',
    answer:
      'Our API sleeps when idle to keep the service free. The first request after a quiet period can take up to a minute while it wakes up; later checks are much quicker, though a full site analysis can still take up to 30 seconds because of the speed test.',
  },
];
