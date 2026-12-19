// Builds /og/<key>.png for every entry in src/og/cards.ts at build time.
import type { APIRoute, GetStaticPaths } from 'astro';
import { renderCard, type Card } from '../../og/card';
import { cards } from '../../og/cards';

export const getStaticPaths = (() =>
  [...cards].map(([slug, card]) => ({ params: { slug }, props: { card } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const png = await renderCard(props.card as Card);
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
