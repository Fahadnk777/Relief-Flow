#include <iostream>
#include <vector>
#include <string>
#include <limits>
#include <algorithm>

struct Edge {
    int u, v, dist;
    bool blocked;
};

struct RouteResult {
    int dist;
    std::vector<int> path;
};

RouteResult dijkstra(int numNodes, const std::vector<Edge>& edges, int start, int goal) {
    const int INF = std::numeric_limits<int>::max();
    std::vector<int> dist(numNodes, INF);
    std::vector<int> prev(numNodes, -1);
    std::vector<bool> seen(numNodes, false);
    dist[start] = 0;

    for (int i = 0; i < numNodes; ++i) {
        int u = -1;
        for (int j = 0; j < numNodes; ++j) {
            if (!seen[j] && (u == -1 || dist[j] < dist[u])) u = j;
        }
        if (u == -1 || dist[u] == INF) break;
        seen[u] = true;

        for (const auto& e : edges) {
            if (e.blocked) continue;
            int v = (e.u == u) ? e.v : ((e.v == u) ? e.u : -1);
            if (v != -1 && !seen[v] && dist[u] + e.dist < dist[v]) {
                dist[v] = dist[u] + e.dist;
                prev[v] = u;
            }
        }
    }

    RouteResult res{INF, {}};
    if (dist[goal] != INF) {
        res.dist = dist[goal];
        for (int c = goal; c != -1; c = prev[c]) res.path.push_back(c);
        std::reverse(res.path.begin(), res.path.end());
    }
    return res;
}

int main() {
    std::vector<std::string> names = {
        "Warehouse Depot", "City Hospital", "School Shelter", "Fire Station",
        "Relief Camp", "Power Grid Hub", "Hill Town", "Flooded Village"
    };
    std::vector<Edge> edges = {
        {0,1,10,false}, {0,2,8,false}, {0,3,7,false}, {1,3,6,false},
        {2,3,5,false},  {1,4,9,false}, {3,4,11,false},{3,6,8,false},
        {2,5,9,false},  {5,6,7,false}, {4,7,12,false},{6,7,6,false}
    };

    edges[11].blocked = true; // Example: block Hill Town - Flooded Village
    RouteResult r = dijkstra(names.size(), edges, 0, 7);

    if (r.dist == std::numeric_limits<int>::max()) {
        std::cout << "No road path available. Dispatch Helicopter.\n";
    } else {
        std::cout << "Shortest distance: " << r.dist << " km\nPath: ";
        for (size_t i = 0; i < r.path.size(); ++i) {
            std::cout << names[r.path[i]] << (i + 1 < r.path.size() ? " -> " : "\n");
        }
    }
    return 0;
}
