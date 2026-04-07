import json
from pathlib import Path

from src.stat_engine import StatEngine
from src.monte_carlo import run_experiment


ROOT_DIR = Path(__file__).resolve().parent


def load_data():
    candidate_paths = [
        ROOT_DIR / "data" / "sample_salaries.json",
        ROOT_DIR / "data" / "data" / "sample_salaries.json",
    ]

    for data_file in candidate_paths:
        if data_file.exists():
            with open(data_file, encoding="utf-8") as f:
                return json.load(f)

    raise FileNotFoundError(
        "Could not find sample_salaries.json in data/ or data/data/."
    )


def run_statistics():

    salaries = load_data()

    engine = StatEngine(salaries)

    print("----- Statistical Results -----")

    print("Mean salary:", engine.get_mean())

    print("Median salary:", engine.get_median())

    print("Mode:", engine.get_mode())

    print("Sample Variance:", engine.get_variance())

    print("Population Variance:", engine.get_variance(False))

    print("Standard Deviation:", engine.get_standard_deviation())

    print("Outliers:", engine.get_outliers())


def run_simulation():

    print("\n----- Monte Carlo Simulation -----")

    results = run_experiment()

    for r in results:

        print(
            f"Days: {r['days']} | "
            f"Crashes: {r['crashes']} | "
            f"Probability: {r['simulated_probability']:.4f}"
        )


if __name__ == "__main__":

    run_statistics()

    run_simulation()