// Offline dye study based on Flowstate's splat, pressure and advection passes.
// cc -O3 scripts/render-dye-study.c -lm -o /tmp/render-dye
// Run with "landscape" or "portrait" and redirect stdout to a PPM file.
// For the original GPU implementation, see docs/project-assets.md.
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

enum { MAX_CELLS = 480 * 288, CHANNELS = 5 };
static float fields[2][CHANNELS][MAX_CELLS];
static float pressures[2][MAX_CELLS], divergence[MAX_CELLS];
static int width, height;

static float sample(const float *grid, float x, float y) {
    x = fminf(fmaxf(x, 0), width - 1.001f);
    y = fminf(fmaxf(y, 0), height - 1.001f);
    int column = (int)x, row = (int)y;
    int i = row * width + column;
    float tx = x - column, ty = y - row;
    float top = grid[i] + tx * (grid[i + 1] - grid[i]);
    float bottom = grid[i + width] + tx * (grid[i + width + 1] - grid[i + width]);
    return top + ty * (bottom - top);
}

static void splat(float grid[CHANNELS][MAX_CELLS], float x, float y, float dx,
                  float dy, float radius, const float color[3]) {
    for (int row = (int)fmaxf(1, y - 3 * radius); row < fminf(height - 1, y + 3 * radius); row++) {
        for (int col = (int)fmaxf(1, x - 3 * radius); col < fminf(width - 1, x + 3 * radius); col++) {
            int i = row * width + col;
            float px = col - x, py = row - y;
            float amount = expf(-(px * px + py * py) / (radius * radius));
            grid[0][i] += dx * amount;
            grid[1][i] += dy * amount;
            for (int channel = 0; channel < 3; channel++) {
                grid[channel + 2][i] += color[channel] * amount;
            }
        }
    }
}

static void step(float grid[CHANNELS][MAX_CELLS], float next[CHANNELS][MAX_CELLS]) {
    for (int y = 1; y < height - 1; y++) {
        for (int x = 1; x < width - 1; x++) {
            int i = y * width + x;
            divergence[i] = 0.5f * (grid[0][i + 1] - grid[0][i - 1]
                               + grid[1][i + width] - grid[1][i - width]);
        }
    }
    for (int round = 0; round < 12; round++) {
        float *read = pressures[round % 2], *write = pressures[1 - round % 2];
        for (int y = 1; y < height - 1; y++) {
            for (int x = 1; x < width - 1; x++) {
                int i = y * width + x;
                write[i] = (read[i - 1] + read[i + 1] + read[i - width]
                           + read[i + width] - divergence[i]) * 0.25f;
            }
        }
    }
    for (int y = 1; y < height - 1; y++) {
        for (int x = 1; x < width - 1; x++) {
            int i = y * width + x;
            grid[0][i] -= pressures[0][i + 1] - pressures[0][i - 1];
            grid[1][i] -= pressures[0][i + width] - pressures[0][i - width];
        }
    }
    for (int y = 1; y < height - 1; y++) {
        for (int x = 1; x < width - 1; x++) {
            int i = y * width + x;
            float px = x - grid[0][i], py = y - grid[1][i];
            for (int channel = 0; channel < CHANNELS; channel++) {
                float retention = channel < 2 ? .985f : .996f;
                next[channel][i] = sample(grid[channel], px, py) * retention;
            }
        }
    }
}

static void paint(float grid[CHANNELS][MAX_CELLS], int portrait) {
    const float colors[][3] = {{.024f,.14f,1.f},{1.f,.115f,.087f},{.21f,.88f,.95f}};
    const float pi = 3.14159265f;
    for (int f = 0; f < 118; f++) {
        float t = f / 117.f;
        for (int jet = 0; jet < 3; jet++) {
            float phase = 2 * pi * jet / 3 + (3.9f + .2f * jet) * t;
            float winding = .96f - .72f * t;
            float x = width * (.5f + .44f * winding * cosf(phase));
            float y = height * (.49f + .47f * winding * sinf(phase * (portrait ? 1.07f : 1)));
            float push = 3.2f + 1.6f * sinf(21 * t + jet);
            float color[3];
            for (int channel = 0; channel < 3; channel++) {
                color[channel] = colors[jet][channel] * (.22f + .30f * (1 + sinf(t * 39 + jet)));
            }
            float dx = -sinf(phase) * push - cosf(phase) * 2.1f;
            float dy = cosf(phase) * push - sinf(phase) * 2.1f;
            splat(grid, x, y, dx, dy, (jet == 2 ? 7.f : 10.f) * (1 + .25f * cosf(20 * t)), color);
        }
        float (*next)[MAX_CELLS] = fields[1 - f % 2];
        step(grid, next);
        grid = next;
    }

    printf("P6\n%d %d\n255\n", width * 2, height * 2);
    for (int y = 0; y < height * 2; y++) {
        for (int x = 0; x < width * 2; x++) {
            unsigned char rgb[3];
            for (int channel = 0; channel < 3; channel++) {
                float value = sample(grid[channel + 2], .5f * x, .5f * y);
                float tone = 1 - expf(-value * 1.45f);
                rgb[channel] = (unsigned char)(4 + 249 * powf(tone, .76f));
            }
            fwrite(rgb, 1, sizeof rgb, stdout);
        }
    }
}

int main(int argc, char **argv) {
    int portrait = argc == 2 && strcmp(argv[1], "portrait") == 0;
    width = portrait ? 252 : 480;
    height = portrait ? 378 : 288;
    paint(fields[0], portrait);
    return ferror(stdout) ? EXIT_FAILURE : EXIT_SUCCESS;
}
