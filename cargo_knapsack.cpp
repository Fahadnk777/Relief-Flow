#include <iostream>
#include <vector>
#include <string>

struct CargoItem {
    std::string name;
    int weight;
    int value;
};

int main() {
    std::vector<CargoItem> items = {
        {"Medical Kits",  5,  90},
        {"Water Bottles", 10, 80},
        {"Food Packs",    15, 70},
        {"Tents & Gear",  20, 60}
    };
    int cap = 30;
    int n = static_cast<int>(items.size());

    std::vector<std::vector<int>> dp(n + 1, std::vector<int>(cap + 1, 0));
    for (int i = 1; i <= n; ++i) {
        for (int w = 0; w <= cap; ++w) {
            if (items[i - 1].weight <= w) {
                int take = dp[i - 1][w - items[i - 1].weight] + items[i - 1].value;
                dp[i][w] = std::max(dp[i - 1][w], take);
            } else {
                dp[i][w] = dp[i - 1][w];
            }
        }
    }

    std::cout << "Capacity: " << cap << " kg | Max Utility: " << dp[n][cap] << " pts\n";
    int w = cap;
    for (int i = n; i > 0 && dp[i][w] > 0; --i) {
        if (dp[i][w] != dp[i - 1][w]) {
            std::cout << " - " << items[i - 1].name << " (" << items[i - 1].weight << " kg)\n";
            w -= items[i - 1].weight;
        }
    }
    return 0;
}
