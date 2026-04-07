from collections import Counter
from math import sqrt
from typing import List, Union


Number = Union[int, float]


class StatEngine:
    def __init__(self, data):
        self.data = self._clean_data(data)

        if len(self.data) == 0:
            raise ValueError("Dataset is empty after cleaning.")

    # ---------- Data Cleaning ----------
    def _clean_data(self, data):
        if not isinstance(data, (list, tuple)):
            raise TypeError("Data must be a list or tuple.")

        cleaned = []
        for value in data:
            if isinstance(value, (int, float)):
                cleaned.append(value)
            elif isinstance(value, str):
                try:
                    cleaned.append(float(value))
                except ValueError:
                    raise TypeError(f"Invalid value in dataset: {value}")
            else:
                raise TypeError(f"Unsupported data type: {type(value)}")

        return cleaned

    # ---------- Central Tendency ----------
    def get_mean(self):
        return sum(self.data) / len(self.data)

    def get_median(self):
        sorted_data = sorted(self.data)
        n = len(sorted_data)
        mid = n // 2

        if n % 2 == 0:
            return (sorted_data[mid - 1] + sorted_data[mid]) / 2
        else:
            return sorted_data[mid]

    def get_mode(self):
        counts = Counter(self.data)
        max_freq = max(counts.values())

        if max_freq == 1:
            return "No mode (all values are unique)"

        modes = [num for num, freq in counts.items() if freq == max_freq]
        return modes

    # ---------- Dispersion ----------
    def get_variance(self, is_sample=True):
        n = len(self.data)

        if is_sample and n < 2:
            raise ValueError("Sample variance requires at least 2 data points.")

        mean = self.get_mean()

        squared_diff = [(x - mean) ** 2 for x in self.data]

        if is_sample:
            return sum(squared_diff) / (n - 1)  # Bessel correction
        else:
            return sum(squared_diff) / n

    def get_standard_deviation(self, is_sample=True):
        variance = self.get_variance(is_sample)
        return sqrt(variance)

    # ---------- Outliers ----------
    def get_outliers(self, threshold=2):
        mean = self.get_mean()
        std_dev = self.get_standard_deviation()

        outliers = []

        for x in self.data:
            z_score = abs(x - mean) / std_dev
            if z_score > threshold:
                outliers.append(x)

        return outliers