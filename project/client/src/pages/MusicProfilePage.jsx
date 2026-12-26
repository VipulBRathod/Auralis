import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import {
  createGenreArtwork,
  GENRES,
  LANGUAGES,
} from "../data/musicProfileCatalog.js";

const STEPS = [
  { id: "genres", label: "Genres", icon: "album" },
  { id: "artists", label: "Artists", icon: "person" },
  { id: "songs", label: "Songs", icon: "music_note" },
  { id: "languages", label: "Languages", icon: "translate" },
];

export default function MusicProfilePage() {
  const { getMusicProfile, saveMusicProfile, searchMusic, getGenreImages } =
    useAuth();
  const [favoriteArtists, setFavoriteArtists] = useState([]);
  const [favoriteSongs, setFavoriteSongs] = useState([]);
  const [genres, setGenres] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [completionState, setCompletionState] = useState("incomplete");
  const [activeStep, setActiveStep] = useState(0);
  const [artistQuery, setArtistQuery] = useState("");
  const [songQuery, setSongQuery] = useState("");
  const [artistResults, setArtistResults] = useState([]);
  const [trackResults, setTrackResults] = useState([]);
  const [searchingArtists, setSearchingArtists] = useState(false);
  const [searchingTracks, setSearchingTracks] = useState(false);
  const [genreImages, setGenreImages] = useState({});
  const [loadingGenreImages, setLoadingGenreImages] = useState(true);
  const [genreImageError, setGenreImageError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    let active = true;
    getMusicProfile()
      .then((profile) => {
        if (!active) {
          return;
        }
        setFavoriteArtists(profile.favoriteArtists);
        setFavoriteSongs(profile.favoriteSongs);
        setGenres(profile.genres);
        setLanguages(profile.languages);
        setCompletionState(profile.completionState);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    getGenreImages(GENRES.map((genre) => genre.name))
      .then((data) => {
        if (!active) {
          return;
        }
        setGenreImages(
          Object.fromEntries(data.genres.map((genre) => [genre.name, genre])),
        );
        if (data.errors?.length > 0) {
          setGenreImageError(
            "Some genre images could not be loaded. Original artwork is shown for those genres.",
          );
        }
      })
      .catch((requestError) => {
        if (active) {
          setGenreImageError(requestError.message);
        }
      })
      .finally(() => {
        if (active) {
          setLoadingGenreImages(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setSearchingArtists(true);
    searchMusic("Arctic Monkeys", "artist", 20)
      .then((data) => {
        if (active) {
          setArtistResults(data.artists || []);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message);
        }
      })
      .finally(() => {
        if (active) {
          setSearchingArtists(false);
        }
      });

    setSearchingTracks(true);
    searchMusic("505 Arctic Monkeys", "track", 20)
      .then((data) => {
        if (active) {
          setTrackResults(data.tracks || []);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message);
        }
      })
      .finally(() => {
        if (active) {
          setSearchingTracks(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const query = artistQuery.trim();
    if (query.length < 2) {
      return;
    }

    const timeout = setTimeout(() => {
      setSearchingArtists(true);
      searchMusic(query, "artist", 20)
        .then((data) => setArtistResults(data.artists || []))
        .catch((requestError) => setError(requestError.message))
        .finally(() => setSearchingArtists(false));
    }, 350);

    return () => clearTimeout(timeout);
  }, [artistQuery]);

  useEffect(() => {
    const query = songQuery.trim();
    if (query.length < 2) {
      return;
    }

    const timeout = setTimeout(() => {
      setSearchingTracks(true);
      searchMusic(query, "track", 20)
        .then((data) => setTrackResults(data.tracks || []))
        .catch((requestError) => setError(requestError.message))
        .finally(() => setSearchingTracks(false));
    }, 350);

    return () => clearTimeout(timeout);
  }, [songQuery]);

  const minimums = {
    genres: 3,
    artists: 2,
    songs: 2,
    languages: 2,
  };
  const selectedCounts = {
    genres: genres.length,
    artists: favoriteArtists.length,
    songs: favoriteSongs.length,
    languages: languages.length,
  };
  const completedCategories = Object.entries(minimums).filter(
    ([key, minimum]) => selectedCounts[key] >= minimum,
  ).length;
  const allCategoriesComplete = completedCategories === 4;
  const currentStepReady =
    selectedCounts[STEPS[activeStep].id] >= minimums[STEPS[activeStep].id];
  const tasteProgress = completionState === "complete" ? 100 : 35;

  function toggleSelection(value, selected, setSelected, limit = 20) {
    setError("");
    setSelected((current) => {
      if (current.includes(value)) {
        return current.filter((item) => item !== value);
      }
      if (current.length >= limit) {
        setError(`You can select at most ${limit} entries.`);
        return current;
      }
      return [...current, value];
    });
  }

  function addSong(song) {
    setError("");
    setFavoriteSongs((current) => {
      const duplicate = current.some(
        (item) => item.title === song.title && item.artist === song.artist,
      );
      if (duplicate) {
        setError("That song is already in your taste profile.");
        return current;
      }
      if (current.length >= 20) {
        setError("You can add at most 20 favourite songs.");
        return current;
      }
      return [...current, song];
    });
  }

  function removeSong(song) {
    setFavoriteSongs((current) =>
      current.filter(
        (item) => item.title !== song.title || item.artist !== song.artist,
      ),
    );
  }

  async function saveProfile(event) {
    event?.preventDefault();
    setError("");
    setStatus("");
    setSubmitting(true);

    try {
      const profile = await saveMusicProfile({
        favoriteArtists,
        favoriteSongs,
        genres,
        languages,
      });
      setCompletionState(profile.completionState);
      setStatus(
        profile.completionState === "complete"
          ? "Your music taste profile is complete."
          : "Preferences saved. Add selections in every category to complete your profile.",
      );
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  function nextStep() {
    setError("");
    setActiveStep((current) => Math.min(current + 1, STEPS.length - 1));
  }

  function previousStep() {
    setError("");
    setActiveStep((current) => Math.max(current - 1, 0));
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0B0B0F] text-sm text-[#9693A2]">
        Loading your music taste profile…
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0B0F] font-[Manrope] text-[#F4F0FA]">
      <header className="border-b border-[#292735] bg-[#0B0B0F]/95 px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link className="flex items-center gap-3" to="/">
            <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg bg-[#F4F0FA] p-1">
              <img
                className="h-full w-full object-contain"
                src="/auralis-logo.png"
                alt=""
              />
            </span>
            <span className="flex flex-col">
              <span className="font-[Grand_Hotel] text-[26px] leading-5 text-[#F4F0FA]">
                Auralis
              </span>
              <span className="mt-1 text-[10px] text-[#9693A2]">
                Auralis — Sonic Social
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <span className="rounded-full border border-[#292735] bg-[#15151D] px-3 py-1 text-xs font-semibold text-[#9693A2]">
              Step 2 of 4
            </span>
            <Link
              className="text-xs font-bold text-[#9693A2] hover:text-[#F4F0FA]"
              to="/profile"
            >
              Back
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <section aria-labelledby="onboarding-heading">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#9693A2]">
                Step 2 of 4
              </p>
              <h1
                id="onboarding-heading"
                className="mt-2 text-[28px] font-extrabold leading-[34px] tracking-[-0.04em]"
              >
                Tune Your Sonic DNA
              </h1>
              <p className="mt-2 text-sm text-[#9693A2]">
                Choose the genres, artists, songs and languages that define your
                sound
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                completionState === "complete"
                  ? "bg-[#34D399] text-[#062E22]"
                  : "bg-[#4D007A] text-[#F3DAFF]"
              }`}
            >
              Taste Profile {tasteProgress}% Complete
            </span>
          </div>

          <div className="mt-5">
            <div className="mb-2 flex justify-between text-[10px] font-semibold text-[#9693A2]">
              <span>Onboarding Progress</span>
              <span>{tasteProgress}%</span>
            </div>
            <div className="h-1 overflow-hidden rounded-full bg-[#292735]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#B64CFF] to-[#FF4F91]"
                style={{ width: `${tasteProgress}%` }}
              />
            </div>
          </div>
        </section>

        <nav
          className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4"
          aria-label="Taste onboarding steps"
        >
          {STEPS.map((step, index) => (
            <button
              key={step.id}
              className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-xs font-bold transition ${
                activeStep === index
                  ? "border-[#B64CFF] bg-[#4D007A] text-[#F3DAFF]"
                  : "border-[#292735] bg-[#15151D] text-[#9693A2] hover:text-[#F4F0FA]"
              }`}
              type="button"
              onClick={() => {
                setError("");
                setStatus("");
                setActiveStep(index);
              }}
            >
              <StepIcon name={step.icon} />
              {index + 1}. {step.label}
            </button>
          ))}
        </nav>

        <form className="mt-6" onSubmit={saveProfile}>
          {activeStep === 0 && (
            <GenreStep
              genres={genres}
              genreImages={genreImages}
              loadingGenreImages={loadingGenreImages}
              genreImageError={genreImageError}
              toggleGenre={(value) => toggleSelection(value, genres, setGenres)}
            />
          )}
          {activeStep === 1 && (
            <ArtistStep
              favoriteArtists={favoriteArtists}
              artistResults={artistResults}
              artistQuery={artistQuery}
              setArtistQuery={setArtistQuery}
              searching={searchingArtists}
              toggleArtist={(value) =>
                toggleSelection(value, favoriteArtists, setFavoriteArtists)
              }
            />
          )}

          {activeStep === 2 && (
            <SongStep
              favoriteSongs={favoriteSongs}
              trackResults={trackResults}
              songQuery={songQuery}
              setSongQuery={setSongQuery}
              searching={searchingTracks}
              addSong={addSong}
              removeSong={removeSong}
            />
          )}

          {activeStep === 3 && (
            <LanguageStep
              languages={languages}
              toggleLanguage={(value) =>
                toggleSelection(value, languages, setLanguages)
              }
            />
          )}

          {error && (
            <p role="alert" className="mt-5 text-sm text-[#FF5449]">
              {error}
            </p>
          )}
          {status && (
            <p role="status" className="mt-5 text-sm text-[#34D399]">
              {status}
            </p>
          )}

          <footer className="sticky bottom-0 mt-8 border-t border-[#292735] bg-[#0B0B0F]/95 py-4 backdrop-blur">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold text-[#F4F0FA]">
                  {completedCategories} of 4 selections complete
                </p>
                <p className="mt-1 text-[11px] text-[#9693A2]">
                  {genres.length} genres · {favoriteArtists.length} artists ·{" "}
                  {favoriteSongs.length} songs · {languages.length} languages
                  selected
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  className="rounded-lg border border-[#292735] px-4 py-2 text-xs font-bold text-[#9693A2] disabled:opacity-40"
                  type="button"
                  onClick={previousStep}
                  disabled={activeStep === 0}
                >
                  Previous
                </button>
                <button
                  className="rounded-lg border border-[#292735] px-4 py-2 text-xs font-bold text-[#F4F0FA] disabled:opacity-40"
                  type="button"
                  onClick={nextStep}
                  disabled={
                    activeStep === STEPS.length - 1 || !currentStepReady
                  }
                >
                  Next Step
                </button>
                <button
                  className="rounded-lg bg-[#B64CFF] px-5 py-2 text-xs font-bold text-[#0B0B0F] disabled:cursor-not-allowed disabled:opacity-50"
                  type="submit"
                  disabled={submitting || !allCategoriesComplete}
                >
                  {submitting ? "Saving…" : "Save Music Taste Profile"}
                </button>
              </div>
            </div>
          </footer>
        </form>
      </main>
    </div>
  );
}

function GenreStep({
  genres,
  genreImages,
  loadingGenreImages,
  genreImageError,
  toggleGenre,
}) {
  return (
    <section aria-labelledby="genre-heading">
      <StepHeading
        id="genre-heading"
        title="Choose your favourite genres"
        description="Select at least three genres"
        count={`${genres.length} selected (min 3)`}
      />
      {loadingGenreImages && (
        <p className="mt-4 text-xs text-[#9693A2]">
          Loading real genre artwork…
        </p>
      )}
      {genreImageError && (
        <p role="alert" className="mt-4 text-xs text-[#FF5449]">
          {genreImageError}
        </p>
      )}
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {GENRES.map((genre) => {
          const selected = genres.includes(genre.name);
          return (
            <button
              key={genre.name}
              className={`group relative aspect-[16/10] overflow-hidden rounded-xl border text-left transition ${
                selected
                  ? "border-[#B64CFF] ring-2 ring-[#B64CFF]/35"
                  : "border-[#292735] hover:border-[#46464F]"
              }`}
              type="button"
              onClick={() => toggleGenre(genre.name)}
            >
              <img
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                src={
                  genreImages[genre.name]?.image ||
                  createGenreArtwork(genre.name, genre.colors)
                }
                alt=""
              />
              <span className="absolute inset-0 bg-gradient-to-t from-[#0B0B0F] via-[#0B0B0F]/20 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 p-3">
                <span className="block text-sm font-bold text-[#F4F0FA]">
                  {genre.name}
                </span>
                <span className="mt-1 block text-[11px] text-[#D7D1E0]">
                  {genre.meaning}
                </span>
              </span>
              {selected && (
                <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#B64CFF] text-xs font-bold text-[#0B0B0F]">
                  ✓
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}

function ArtistStep({
  favoriteArtists,
  artistResults,
  artistQuery,
  setArtistQuery,
  searching,
  toggleArtist,
}) {
  return (
    <section aria-labelledby="artist-heading">
      <StepHeading
        id="artist-heading"
        title="Choose your favourite artists"
        description="Select at least two artists"
        count={`${favoriteArtists.length} selected (min 2)`}
      />
      <SearchInput
        value={artistQuery}
        onChange={setArtistQuery}
        placeholder="Search artists"
        label="Search artists"
      />

      {searching && (
        <p className="mt-5 text-sm text-[#9693A2]">Searching Spotify…</p>
      )}
      {!searching &&
        artistQuery.trim().length >= 2 &&
        artistResults.length === 0 && (
          <EmptyState message="No artists match your search." />
        )}
      {artistResults.length > 0 && (
        <div className="mt-5 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          {artistResults.map((artist) => {
            const selected = favoriteArtists.includes(artist.name);
            return (
              <button
                key={artist.id}
                className="group flex flex-col items-center text-center"
                type="button"
                onClick={() => toggleArtist(artist.name)}
              >
                <span
                  className={`relative h-24 w-24 overflow-hidden rounded-full border-2 transition ${
                    selected
                      ? "border-[#B64CFF] ring-2 ring-[#B64CFF]/35"
                      : "border-[#292735] group-hover:border-[#46464F]"
                  }`}
                >
                  {artist.image ? (
                    <img
                      className="h-full w-full object-cover"
                      src={artist.image}
                      alt=""
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center bg-[#232230] text-lg font-bold text-[#F4F0FA]">
                      {artist.name.slice(0, 1)}
                    </span>
                  )}
                  {selected && (
                    <span className="absolute inset-0 flex items-center justify-center bg-[#0B0B0F]/55 text-lg font-bold text-[#F4F0FA]">
                      ✓
                    </span>
                  )}
                </span>
                <span className="mt-3 text-xs font-bold text-[#F4F0FA]">
                  {artist.name}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

function SongStep({
  favoriteSongs,
  trackResults,
  songQuery,
  setSongQuery,
  searching,
  addSong,
  removeSong,
}) {
  const [playingId, setPlayingId] = useState(null);
  const [playError, setPlayError] = useState("");
  const audioRef = useRef(null);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  function playSong(song) {
    setPlayError("");
    if (!song.previewUrl) {
      setPlayError("A preview is not available for this song.");
      return;
    }

    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    if (playingId === song.id && !audio.paused) {
      audio.pause();
      setPlayingId(null);
      return;
    }

    audio.pause();
    audio.src = song.previewUrl;
    audio.load();
    audio
      .play()
      .then(() => setPlayingId(song.id))
      .catch(() => {
        setPlayError("Preview playback was blocked by the browser.");
        setPlayingId(null);
      });
  }

  return (
    <section aria-labelledby="song-heading">
      <StepHeading
        id="song-heading"
        title="Add your favourite songs"
        description="Search and add at least two songs"
        count={`${favoriteSongs.length} selected (min 2)`}
      />
      <SearchInput
        value={songQuery}
        onChange={setSongQuery}
        placeholder="Search songs or artists"
        label="Search songs"
      />

      {favoriteSongs.length > 0 && (
        <div className="mt-5 rounded-xl border border-[#292735] bg-[#15151D] p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#9693A2]">
            Selected songs · {favoriteSongs.length}/20
          </p>
          <div className="flex flex-wrap gap-2">
            {favoriteSongs.map((song) => (
              <button
                key={song.id || `${song.title}-${song.artist}`}
                className="rounded-full border border-[#B64CFF]/60 bg-[#4D007A]/35 px-4 py-2 text-xs font-semibold text-[#F3DAFF] hover:border-[#FF4F91]"
                type="button"
                onClick={() => removeSong(song)}
                title={`Remove ${song.title}`}
              >
                {song.title} · {song.artist} ×
              </button>
            ))}
          </div>
        </div>
      )}

      {searching && (
        <p className="mt-5 text-sm text-[#9693A2]">Searching Spotify…</p>
      )}
      {playError && (
        <p role="alert" className="mt-4 text-sm text-[#FF5449]">
          {playError}
        </p>
      )}
      {!searching &&
        songQuery.trim().length >= 2 &&
        trackResults.length === 0 && (
          <EmptyState message="No songs match your search." />
        )}
      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        {trackResults.map((song) => {
          const selected = favoriteSongs.some(
            (item) => item.title === song.title && item.artist === song.artist,
          );
          return (
            <div
              key={song.id}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                selected
                  ? "border-[#B64CFF] bg-[#4D007A]/30"
                  : "border-[#292735] bg-[#15151D] hover:border-[#46464F]"
              }`}
              onClick={() => playSong(song)}
            >
              <span className="relative h-12 w-12 shrink-0">
                {song.image ? (
                  <img
                    className="h-full w-full rounded-lg object-cover"
                    src={song.image}
                    alt=""
                  />
                ) : (
                  <span
                    className="block h-full w-full rounded-lg"
                    style={{
                      background: `linear-gradient(135deg, ${songColor(song.artist)}, #0B0B0F)`,
                    }}
                    aria-hidden="true"
                  />
                )}
                <span className="absolute inset-0 flex items-center justify-center rounded-lg bg-[#0B0B0F]/45 text-sm font-bold text-[#F4F0FA]">
                  {playingId === song.id ? "Ⅱ" : "▶"}
                </span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold text-[#F4F0FA]">
                  {song.title}
                </span>
                <span className="mt-1 block truncate text-xs text-[#9693A2]">
                  {song.artist}
                </span>
                {song.album && (
                  <span className="mt-1 block truncate text-[11px] text-[#9693A2]">
                    {song.album}
                  </span>
                )}
              </span>
              <button
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-lg font-bold ${
                  selected
                    ? "border border-[#292735] text-[#9693A2]"
                    : "bg-[#B64CFF] text-[#0B0B0F]"
                }`}
                type="button"
                disabled={selected}
                onClick={(event) => {
                  event.stopPropagation();
                  addSong(song);
                }}
                aria-label={
                  selected
                    ? `${song.title} already selected`
                    : `Add ${song.title}`
                }
              >
                {selected ? "✓" : "+"}
              </button>
            </div>
          );
        })}
      </div>
      <audio ref={audioRef} preload="none" onEnded={() => setPlayingId(null)} />
    </section>
  );
}

function LanguageStep({ languages, toggleLanguage }) {
  return (
    <section aria-labelledby="language-heading">
      <StepHeading
        id="language-heading"
        title="Choose your music languages"
        description="Select at least two languages"
        count={`${languages.length} selected (min 2)`}
      />
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {LANGUAGES.map((language) => {
          const selected = languages.includes(language);
          return (
            <button
              key={language}
              className={`flex items-center justify-between rounded-xl border p-4 text-left transition ${
                selected
                  ? "border-[#B64CFF] bg-[#4D007A]/35"
                  : "border-[#292735] bg-[#15151D] hover:border-[#46464F]"
              }`}
              type="button"
              onClick={() => toggleLanguage(language)}
            >
              <span className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#232230] text-xs font-bold text-[#F3DAFF]">
                  {languageInitial(language)}
                </span>
                <span>
                  <span className="block text-sm font-bold text-[#F4F0FA]">
                    {language}
                  </span>
                  <span className="mt-1 block text-xs text-[#9693A2]">
                    {selected ? "Selected" : "Tap to select"}
                  </span>
                </span>
              </span>
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full ${
                  selected
                    ? "bg-[#B64CFF] text-[#0B0B0F]"
                    : "border border-[#46464F] text-transparent"
                }`}
              >
                ✓
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function StepHeading({ id, title, description, count }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2
          id={id}
          className="text-xl font-bold tracking-[-0.03em] text-[#F4F0FA]"
        >
          {title}
        </h2>
        <p className="mt-1 text-sm text-[#9693A2]">{description}</p>
      </div>
      <span className="text-xs font-semibold text-[#9693A2]">{count}</span>
    </div>
  );
}

function SearchInput({ value, onChange, placeholder, label }) {
  return (
    <label className="mt-4 block">
      <span className="sr-only">{label}</span>
      <input
        className="w-full rounded-xl border border-[#292735] bg-[#15151D] px-4 py-3 text-sm text-[#F4F0FA] outline-none transition-colors focus:border-[#B64CFF]"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
    </label>
  );
}

function EmptyState({ message }) {
  return (
    <p className="mt-4 rounded-xl border border-[#292735] bg-[#15151D] p-4 text-sm text-[#9693A2]">
      {message}
    </p>
  );
}

function StepIcon({ name }) {
  const icons = {
    album: "▦",
    person: "●",
    music_note: "♪",
    translate: "文",
  };
  return (
    <span aria-hidden="true" className="text-sm">
      {icons[name]}
    </span>
  );
}

function languageInitial(language) {
  const initials = {
    English: "EN",
    Hindi: "HI",
    Spanish: "ES",
    Korean: "KO",
    Japanese: "JP",
    Punjabi: "PA",
    Tamil: "TA",
    Telugu: "TE",
    Marathi: "MR",
    Urdu: "UR",
  };
  return initials[language] || language.slice(0, 2).toUpperCase();
}

function songColor(artist) {
  const hash = [...artist].reduce(
    (total, character) => total + character.charCodeAt(0),
    0,
  );
  const colors = ["#B64CFF", "#FF4F91", "#22D3EE", "#F59E0B", "#34D399"];
  return colors[hash % colors.length];
}
