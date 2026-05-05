#include <iostream>
#include <cstring>
using namespace std;

void closure(char result[], char left[][10], char right[][10], int n)
{
    bool changed = true;

    while (changed)
    {
        changed = false;

        for (int i = 0; i < n; i++)
        {
            bool found = true;

            // check if left side is in result
            for (int j = 0; j < strlen(left[i]); j++)
            {
                if (strchr(result, left[i][j]) == NULL)
                {
                    found = false;
                    break;
                }
            }

            // add right side attributes
            if (found)
            {
                for (int j = 0; j < strlen(right[i]); j++)
                {
                    if (strchr(result, right[i][j]) == NULL)
                    {
                        int len = strlen(result);
                        result[len] = right[i][j];
                        result[len + 1] = '\0';
                        changed = true;
                    }
                }
            }
        }
    }
}

int main()
{
    char left[4][10] = {"A", "BC", "D", "E"};
    char right[4][10] = {"B", "D", "E", "A"};

    char Aclosure[10] = "A";
    char BCclosure[10] = "BC";

    closure(Aclosure, left, right, 4);
    closure(BCclosure, left, right, 4);

    cout << "A+ = " << Aclosure << endl;
    cout << "BC+ = " << BCclosure << endl;

    if (strlen(Aclosure) == 5)
        cout << "A determines all attributes of R\n";
    else
        cout << "A does NOT determine all attributes of R\n";

    return 0;
}