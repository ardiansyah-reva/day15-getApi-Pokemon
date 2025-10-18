"use client";

import { useEffect, useState } from "react";
import Pokedex, { Pokemon } from "pokedex-promise-v2";
import Image from "next/image";

export default function Home() {
  const [pokemons, setPokemons] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPokemon = async () => {
      const P = new Pokedex(); // ✅ dipindah ke dalam useEffect
      try {
        const list = await P.getPokemonsList({ limit: 100, offset: 0 });
        const details = await Promise.all(
          list.results.map(async (p: { name: string }) => {
            const res = await P.getPokemonByName(p.name);
            return res;
          })
        );
        setPokemons(details);
      } catch (err: unknown) { // ✅ ubah any -> unknown
        if (err instanceof Error) {
          console.error("Error:", err.message);
          setError("Gagal mengambil data Pokémon 😢");
        } else {
          console.error("Unknown error:", err);
          setError("Terjadi kesalahan tak diketahui 😢");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchPokemon();
  }, []); // ✅ sekarang dependency array aman

  if (loading) {
    return (
      <div className="text-center mt-20 text-gray-500 italic">
        Loading data Pokémon...
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center mt-20 text-red-500 font-semibold">
        {error}
      </div>
    );
  }

  return (
    <div className="container mx-auto my-10">
      <h1 className="text-2xl font-bold mb-10 text-center">Pokémon List ⚡</h1>

      <input
        type="search"
        placeholder="Cari Pokémon..."
        className="border rounded-lg px-3 py-2 mb-20 w-full max-w-sm mx-auto block"
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
        {pokemons.map((poke, idx) => (
          <div
            key={idx}
            className="border rounded-xl p-4 shadow hover:shadow-lg transition"
          >
            <Image
              src={poke.sprites?.front_default || "/fallback.png"}
              alt={poke.name}
              width={100}
              height={100}
              className="w-24 h-24 mx-auto"
            />

            <h2 className="text-lg font-semibold capitalize text-center mt-2">
              {poke.name}
            </h2>

            <p className="text-center text-sm mt-2">
              Type:{" "}
              {poke.types?.map((t, i) => {
                const type = t.type.name;

                const typeColors: Record<string, string> = {
                  fire: "bg-orange-500",
                  water: "bg-blue-500",
                  grass: "bg-green-500",
                  electric: "bg-yellow-400 text-black",
                  rock: "bg-yellow-800",
                  ground: "bg-amber-700",
                  ice: "bg-cyan-400",
                  dark: "bg-gray-800",
                  fairy: "bg-pink-400",
                  psychic: "bg-purple-500",
                  fighting: "bg-red-600",
                  bug: "bg-lime-500",
                  ghost: "bg-indigo-600",
                  dragon: "bg-indigo-700",
                  poison: "bg-violet-600",
                  normal: "bg-gray-400 text-black",
                  flying: "bg-sky-400",
                  steel: "bg-gray-500",
                };

                const color = typeColors[type] || "bg-gray-300";

                return (
                  <span
                    key={i}
                    className={`px-2 py-1 mx-1 rounded-full text-white text-xs font-semibold ${color}`}
                  >
                    {type}
                  </span>
                );
              })}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
