#include <bits/stdc++.h>
using namespace std;

class Node {
public:
    bool leaf;
    vector<int> keys;
    vector<Node*> child;
    Node* next;

    Node(bool leaf) {
        this->leaf = leaf;
        next = NULL;
    }
};

class BPlusTree {
    int m;
    Node* root;

public:
    BPlusTree(int m) {
        this->m = m;
        root = new Node(true);
    }

    void insert(int key) {
        if (root->keys.size() >= m - 1) {   // FIX 1
            Node* newRoot = new Node(false);
            newRoot->child.push_back(root);
            split(newRoot, 0);
            root = newRoot;
        }
        insertNonFull(root, key);
    }

    void insertNonFull(Node* node, int key) {
        if (node->leaf) {
            node->keys.push_back(key);
            sort(node->keys.begin(), node->keys.end());
        } else {
            int i = node->keys.size() - 1;
            while (i >= 0 && key < node->keys[i]) i--;
            i++;

            if (node->child[i]->keys.size() >= m - 1) {  // FIX 2
                split(node, i);
                if (key >= node->keys[i]) i++;
            }
            insertNonFull(node->child[i], key);
        }
    }

    void split(Node* parent, int i) {
        Node* child = parent->child[i];
        Node* newNode = new Node(child->leaf);

        if (child->leaf) {
            int mid = child->keys.size() / 2;   // FIX 3

            newNode->keys.assign(child->keys.begin() + mid, child->keys.end());
            child->keys.resize(mid);

            newNode->next = child->next;
            child->next = newNode;

            parent->keys.insert(parent->keys.begin() + i, newNode->keys[0]);
            parent->child.insert(parent->child.begin() + i + 1, newNode);
        } else {
            int mid = child->keys.size() / 2;   // FIX 4

            parent->keys.insert(parent->keys.begin() + i, child->keys[mid]);

            newNode->keys.assign(child->keys.begin() + mid + 1, child->keys.end());
            child->keys.resize(mid);

            newNode->child.assign(child->child.begin() + mid + 1, child->child.end());
            child->child.resize(mid + 1);

            parent->child.insert(parent->child.begin() + i + 1, newNode);
        }
    }

    bool search(int key) {
        return searchRec(root, key);
    }

    bool searchRec(Node* node, int key) {
        if (node->leaf) {
            for (int x : node->keys)
                if (x == key) return true;
            return false;
        }

        int i = 0;
        while (i < node->keys.size() && key >= node->keys[i]) i++;
        return searchRec(node->child[i], key);
    }

    void traverse() {
        Node* cur = root;
        while (!cur->leaf)
            cur = cur->child[0];

        while (cur != NULL) {
            for (int x : cur->keys)
                cout << x << " ";
            cur = cur->next;
        }
        cout << endl;
    }
};

int main() {
    BPlusTree t(4);   // 🔥 IMPORTANT: use order 4 (NOT 3)

    t.insert(10);
    t.insert(20);
    t.insert(5);
    t.insert(6);
    t.insert(12);

    cout << "Traversal: ";
    t.traverse();

    cout << "Search 6: " << t.search(6) << endl;
    cout << "Search 15: " << t.search(15) << endl;

    return 0;
}