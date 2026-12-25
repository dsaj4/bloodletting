"""Describe two non-overlapping A20 samples. Never run the archive's code."""
from collections import Counter, defaultdict
from pathlib import Path
from statistics import median
import argparse
import json
import zipfile

REVISION = b"097aaf3564c2247835162d267cbc7c55d2c9039e"
COHORTS = {"200-rotating-sample": (200, 200), "chegs": (368, 184)}
BOSSES = ("Hexaghost", "Slime Boss", "The Guardian")
CAMP_RELICS = {"Coffee Dripper", "Fusion Hammer", "Eternal Feather", "Pantograph",
               "Regal Pillow", "Dream Catcher", "Dream Catcher+", "Peace Pipe",
               "Shovel", "Girya", "Magic Flower", "Mark of the Bloom"}


def read_archive(path):
    used = set()
    with zipfile.ZipFile(path) as z:
        assert z.comment == REVISION, "Use the pinned GitHub archive"
        for cohort, counts in COHORTS.items():
            runs = {}
            files = [x for x in z.namelist() if f"/runs/{cohort}/" in x and x.endswith(".run")]
            for file in files:
                assert z.getinfo(file).file_size < 4_000_000
                run = json.loads(z.read(file))
                key = run["play_id"]
                assert key and key not in used
                assert run == runs.setdefault(key, run)
                assert run["ascension_level"] == 20
                assert not any(run[k] for k in ("is_trial", "is_daily", "chose_seed", "is_beta", "is_endless"))
            assert (len(files), len(runs)) == counts
            used.update(runs)
            yield cohort, list(runs.values())


def camps(run):
    for camp in run["campfire_choices"]:
        floor = int(camp["floor"])
        if 1 < floor <= 15:
            assert run["path_per_floor"][floor - 1] == "R"
            hp, maximum = (run[k + "_hp_per_floor"][floor - 2] for k in ("current", "max"))
            assert 0 < hp <= maximum
            yield floor, camp["key"], hp / maximum


def measure(runs):
    by_version, by_character, by_boss, by_hp, clean, by_next = (defaultdict(Counter) for _ in range(6))
    elite_counts, elite_damage = Counter(), defaultdict(list)
    missing = reached = 0
    pairs, low_hp, examples = Counter(), defaultdict(list), {}
    for r in runs:
        character = r["character_chosen"]
        version = r["build_version"]
        route = r["path_per_floor"][:16]
        hits = {int(v["floor"]): v for v in r["damage_taken"] if v["floor"] <= 16}
        assert len(hits) == sum(v["floor"] <= 16 for v in r["damage_taken"])
        elite_counts[route.count("E")] += 1
        for index, node in enumerate(route, 1):
            if node == "E":
                e = hits[index]
                elite_damage[e["enemies"]].append(int(e["damage"]))
        choices = list(camps(r))
        assert sum(k == "R" for k in route) == len(choices)
        for f, choice, ratio in choices:
            if f == 15:
                continue
            nxt = next((route[i] for i in range(f, len(route)) if route[i] in ("M", "E", "B")), None)
            by_next[nxt][choice] += 1
        if len(route) < 16:
            missing += 1
            continue
        reached += 1
        assert route[14:16] == ["R", "B"] and choices[-1][0] == 15
        boss = hits[16]["enemies"]
        assert boss in BOSSES
        _, choice, hp = choices[-1]
        band = "low" if hp < .4 else "mid" if hp < .7 else "high"
        if band == "low":
            low_hp[boss].append(hp)
        if (version, character) == ("2022-10-04", "WATCHER") and (
                r["current_hp_per_floor"][13], r["max_hp_per_floor"][13]) == (8, 68):
            examples[int(r["timestamp"])] = [boss, choice, r["current_hp_per_floor"][13:16],
                                             r["potions_floor_usage"].count(16)]
        for bucket, key in [(by_character, character), (by_boss, boss), (by_version, version),
                            (by_hp, (band, boss))]:
            bucket[key][choice] += 1
        prior = {i["key"] for i in r["relics_obtained"] if i["floor"] < 15}
        if r["neow_bonus"] == "BOSS_RELIC":
            prior.add(r["relics"][0])
        if not prior & CAMP_RELICS:
            clean[(band, boss)][choice] += 1
        if len(choices) >= 2:
            pairs[(choices[-2][1], choice)] += 1

    def table(groups):
        return {"|".join(key) if isinstance(key, tuple) else str(key): dict(sorted(c.items()))
                for key, c in sorted(groups.items(), key=lambda item: str(item[0]))}

    return {
        "start": len(runs), "did_not_reach_boss": missing, "reached": reached,
        "visited_elites_per_run_including_losses": dict(sorted(elite_counts.items())),
        "elite_damage_count_median": {name:[len(vals), median(vals)] for name, vals in sorted(elite_damage.items())},
        "earlier_camps_by_next_combat": table(by_next),
        "last_two_camps": {"|".join(k): n for k, n in sorted(pairs.items())},
        "examples": examples,
        "floor15": {"by_build": table(by_version), "by_character": table(by_character),
                    "low_pre_hp_median": {k:round(median(a), 4) for k,a in low_hp.items()},
                    "by_boss": table(by_boss), "by_pre_hp": table(by_hp),
                    "filter_known_relics": table(clean)}
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    print(json.dumps({k: measure(runs) for k, runs in read_archive(parser.parse_args().archive)}, indent=2))
