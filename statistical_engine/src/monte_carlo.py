import random


CRASH_PROBABILITY = 0.045


def simulate_crashes(days):
    crashes = 0

    for _ in range(days):
        if random.random() < CRASH_PROBABILITY:
            crashes += 1

    simulated_probability = crashes / days

    return {
        "days": days,
        "crashes": crashes,
        "simulated_probability": simulated_probability
    }


def run_experiment():
    trials = [30, 365, 10000]

    results = []

    for t in trials:
        results.append(simulate_crashes(t))

    return results