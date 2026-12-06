// Timeline data for the film. Times are in seconds; coordinates are in 1920×1080 pixels.
export type Tone =
  | "plain"
  | "dim"
  | "shell"
  | "ask"
  | "tool"
  | "add"
  | "remove"
  | "ok"
  | "warn"
  | "progress";
export type Rect = [number, number, number, number];
export interface Line {
  at: number;
  value: string;
  tone: Tone;
}
export interface Prompt {
  start: number;
  ready: number;
  end: number;
  value: string;
}
export interface Pane {
  color: number;
  input: string;
  lines: Line[];
  prompts: Prompt[];
}
export interface Terminal {
  title: string;
  birth: number;
  rect: Rect;
  panes: Pane[];
}
export interface Raise {
  at: number;
  id: number;
}
export interface Pointer {
  at: number;
  x: number;
  y: number;
}
export interface Drag {
  window: number;
  start: number;
  end: number;
  grab: [number, number];
  delta: [number, number];
}
export interface Scene {
  terminals: Terminal[];
  raises: Raise[];
  points: Pointer[];
  drags: Drag[];
}

const line = (at: number, value: string, tone: Tone = "plain"): Line => ({
  at,
  value,
  tone,
});
const prompt = (
  start: number,
  ready: number,
  end: number,
  value: string,
): Prompt => ({ start, ready, end, value });
const pane = (
  color: number,
  input: string,
  lines: Line[],
  prompts: Prompt[] = [],
): Pane => ({ color, input, lines, prompts });
const terminal = (
  title: string,
  birth: number,
  rect: Rect,
  panes: Pane[],
): Terminal => ({ title, birth, rect, panes });

export const scene: Scene = {
  terminals: [
    terminal(
      "riemann — codex",
      -1,
      [93, 88, 1164, 819],
      [
        pane(
          0xa2d3b5,
          "› ",
          [
            line(-18, "riemann on explore/zeros", "dim"),
            line(-17, "codex resume --last", "shell"),
            line(-16, ""),
            line(-15, "╭──────────────────────────────────────────╮", "dim"),
            line(-14, "│  >_ OpenAI Codex                         │"),
            line(-13, "│     ~/research/riemann                   │", "dim"),
            line(-12, "╰──────────────────────────────────────────╯", "dim"),
            line(-11, ""),
            line(-10, "Prove the Riemann hypothesis.", "ask"),
            line(-9, ""),
            line(-8, "• I’ll investigate the nontrivial zeros."),
            line(-7, "  └ Read notes/explicit_formula.md", "dim"),
            line(-5, "  └ Search literature for zero-free regions", "dim"),
            line(-4, ""),
            line(-3, "The critical line is Re(s) = 1/2."),
            line(0.09, "Numerical evidence is not a proof."),
            line(0.2, ""),
            line(1.4, ""),
            line(1.61, "• I’ll test a spectral approach to the zeros."),
            line(1.91, "  └ Edited notes/hilbert_polya.md", "tool"),
            line(2.13, ""),
            line(2.3, "    − Assume the operator is self-adjoint", "remove"),
            line(2.47, "    + Investigate self-adjoint candidates", "add"),
            line(2.73, ""),
            line(3.2, "  └ Added a check for known zeros", "tool"),
            line(4.2, "  └ Running numerical verification", "tool"),
            line(5.06, "     First 100 zeros agree", "ok"),
            line(5.48, ""),
            line(6.02, "The proof still needs a rigorous argument."),
            line(6.18, ""),
            line(7.28, ""),
            line(7.52, "  └ Running higher-precision checks", "tool"),
            line(8.12, "     zeros 1–100 ............ [ 44%]", "dim"),
            line(8.68, "     precision checks ....... [ 84%]", "dim"),
            line(9.4, "     symmetry checks ........ [100%]", "dim"),
            line(10.18, "     Numerical checks passed", "ok"),
            line(10.46, ""),
            line(10.74, "• No proof yet. I’ll examine the assumptions."),
            line(11.2, "  └ Read notes/open_questions.md", "tool"),
            line(11.44, "     Self-adjointness remains unproven.", "dim"),
            line(11.92, ""),
            line(12.27, "  notes/hilbert_polya.md  | 8 ++++++--", "dim"),
            line(12.55, "  scripts/check_zeros.sage  | 9 +++++++++", "dim"),
            line(12.96, "  2 files changed", "dim"),
            line(13.53, ""),
            line(14.23, "• The conjecture remains open."),
            line(14.41, ""),
          ],
          [
            prompt(
              0.41,
              1.25,
              1.36,
              "Explore a spectral approach to the zeros.",
            ),
            prompt(6.82, 7.14, 7.25, "Check the numerical evidence."),
          ],
        ),
        pane(0xa2d3b5, "❯ ", [
          line(-10, "sage check_zeros.sage --bits 100", "shell"),
          line(-9, "checking nontrivial zeta zeros"),
          line(-8, ""),
          line(-7, "________ critical line check ________", "dim"),
          line(-6, "first zero: 14.1347251417i", "remove"),
          line(-5, "Re(s) = 0.5000000000", "remove"),
          line(-4, "100 zeros verified numerically", "warn"),
          line(-3, ""),
          line(-2, "git status --short", "shell"),
          line(-1, " M notes/hilbert_polya.md", "dim"),
          line(4.25, ""),
          line(4.34, "sage check_zeros.sage --bits 200", "shell"),
          line(4.61, "checking zeros..."),
          line(5.05, "..........             [100%]"),
          line(5.21, "100 zeros verified", "ok"),
          line(7.47, ""),
          line(7.56, "sage check_symmetry.sage", "shell"),
          line(8.18, "...................     [ 44%]"),
          line(8.72, ".................       [ 84%]"),
          line(9.43, ".......                 [100%]"),
          line(10.24, "symmetry checks passed", "ok"),
          line(14.95, ""),
          line(15.72, "git status --short", "shell"),
          line(15.91, " M notes/hilbert_polya.md", "dim"),
          line(16.1, " M scripts/check_zeros.sage", "dim"),
        ]),
        pane(0xa2d3b5, "❯ ", [
          line(6.57, "cat notes/open_questions.md", "shell"),
          line(6.71, " Hilbert–Pólya approach", "dim"),
          line(6.91, " Self-adjoint operator?", "dim"),
          line(7.1, " Spectral correspondence?", "dim"),
          line(7.43, ""),
          line(9.81, "rg self-adjoint notes/", "shell"),
          line(10.13, "notes/hilbert_polya.md: candidate operator", "tool"),
          line(10.4, "- assume self-adjointness", "remove"),
          line(10.56, "+ establish domain and boundary conditions", "add"),
          line(10.72, "+ prove self-adjointness", "add"),
          line(12.1, ""),
          line(12.42, "git diff --check", "shell"),
        ]),
      ],
    ),
    terminal(
      "linux-in-rust — claude",
      1.71,
      [791, 150, 963, 743],
      [
        pane(
          0xe8a382,
          "❯ ",
          [
            line(-12, "claude --continue", "shell"),
            line(-11, ""),
            line(-10, "▐▛███▜▌  Claude Code", "tool"),
            line(-9, "▝▜███▛▘  ~/dev/linux-in-rust", "dim"),
            line(-8, "  ▘▘ ▝▝", "tool"),
            line(-7, ""),
            line(-6, "Rewrite Linux in Rust.", "ask"),
            line(-5, ""),
            line(-4, "● Read(kernel/sched/core.c)", "tool"),
            line(-3, "  ⎿ Read 116 lines", "dim"),
            line(-2, "● Read(rust/kernel/task.rs)", "tool"),
            line(-1, ""),
            line(0.7, "The scheduler has a few moving parts."),
            line(1.3, "Let’s start with the task abstraction."),
            line(1.58, ""),
            line(2.86, ""),
            line(3.05, "● Update(rust/kernel/task.rs)", "tool"),
            line(3.35, "  ⎿ Added 4 lines, removed 2 lines", "dim"),
            line(3.63, "    + pub struct Task {", "add"),
            line(3.86, "    +   state: TaskState,", "add"),
            line(4.18, "    + }", "add"),
            line(4.52, ""),
            line(4.94, "● Write(rust/kernel/scheduler.rs)", "tool"),
            line(5.48, "  ⎿ Wrote 34 lines", "dim"),
            line(6.02, "● Bash(cargo test -p scheduler)", "tool"),
            line(7.32, "  ⎿ running scheduler unit tests", "dim"),
            line(7.88, "     ✓ task state transitions", "ok"),
            line(8.14, "     ✓ round-robin queue", "ok"),
            line(8.52, "     ✓ idle task selection", "ok"),
            line(8.84, "     3 passed (2.6s)", "ok"),
            line(9.25, ""),
            line(9.84, "The prototype compiles. Linux is still enormous."),
            line(10.06, ""),
            line(12.18, "● Bash(cargo clippy)", "tool"),
            line(12.45, "  ⎿ checking kernel prototype", "dim"),
            line(13.69, "     0 errors, 0 warnings", "ok"),
            line(14.36, ""),
            line(15.05, "Next: memory management."),
          ],
          [prompt(1.95, 2.57, 2.76, "Start with a Rust scheduler prototype.")],
        ),
        pane(0x9db9ec, "", [
          line(-12, "cargo build -p kernel", "shell"),
          line(-11, ""),
          line(-10, "  Compiling kernel v0.1.0", "ok"),
          line(-9, ""),
          line(-8, "  target: aarch64-unknown-none", "tool"),
          line(-7, "  profile: development", "dim"),
          line(-6, ""),
          line(0.25, "14:38:44  building scheduler"),
          line(1.52, "14:38:45  checking task state"),
          line(3.58, "14:38:47  compiled scheduler", "ok"),
          line(3.68, "  rust/kernel/scheduler.rs", "dim"),
          line(5.22, "14:38:49  checking memory"),
          line(6.56, "14:38:51  building drivers"),
          line(7.94, "14:38:52  linking kernel"),
          line(8.65, "14:38:53  build in progress"),
          line(10.96, "14:38:55  running tests"),
          line(13.24, "14:38:57  tests in progress"),
          line(15.2, "14:38:59  prototype ready"),
        ]),
      ],
    ),
    terminal(
      "fusion-reactor — gemini",
      3.42,
      [276, 350, 1098, 648],
      [
        pane(
          0x9db9ec,
          "> ",
          [
            line(-8, "gemini --resume latest", "shell"),
            line(-7, ""),
            line(-6, "✦ Gemini CLI", "tool"),
            line(-5, "  ~/research/fusion", "dim"),
            line(-4, ""),
            line(-3, "Design a net-positive fusion reactor.", "ask"),
            line(-2, "╭─ read_file: reactor/plasma.yaml", "tool"),
            line(-1, "╰─ tokamak parameters loaded", "dim"),
            line(0.64, ""),
            line(1.73, "The plasma needs stable confinement."),
            line(2.49, "A simulation is not a working reactor."),
            line(2.78, ""),
            line(4.45, ""),
            line(4.64, "✦ I’ll simulate the magnetic field."),
            line(
              5.06,
              "  Shell: mpirun -n 24 ./plasma_solver input.h5",
              "tool",
            ),
            line(5.79, ""),
            line(6.12, "  Solving magnetohydrodynamics", "dim"),
            line(8.46, "  Checking plasma stability…", "dim"),
            line(12.19, "  Writing confinement report", "tool"),
            line(13.45, "✦ Simulation complete. Review assumptions.", "ok"),
            line(14.18, "  Report saved to artifacts/plasma-report.txt", "dim"),
            line(15.59, ""),
          ],
          [prompt(3.57, 4.25, 4.42, "Simulate a stable plasma configuration.")],
        ),
        pane(0xb4cb85, "", [
          line(4.68, "mpirun -n 24 ./plasma_solver input.h5", "shell"),
          line(4.82, "tokamak mesh · 96,000 cells", "dim"),
          line(5.12, "spawning solver pool (24)", "dim"),
          line(5.35, ""),
          line(5.42, "", "progress"),
          line(10.18, "computing magnetic equilibrium", "dim"),
          line(12.65, "exporting confinement report", "dim"),
          line(13.45, "simulation complete · review required", "ok"),
        ]),
      ],
    ),
    terminal(
      "mars-colony — aider",
      5.19,
      [118, 473, 952, 504],
      [
        pane(
          0xc9abde,
          "> ",
          [
            line(5.19, "aider habitat.md life-support.md", "shell"),
            line(5.29, "Aider · project: mars-colony", "tool"),
            line(5.4, "Mapping habitat modules", "dim"),
            line(5.54, "Added habitat.md to the chat.", "dim"),
            line(5.7, "Added life-support.md to the chat.", "dim"),
            line(5.78, ""),
            line(6.46, ""),
            line(6.66, "I’ll estimate the colony’s needs."),
            line(6.97, "julia --project habitat_budget.jl --crew 100", "shell"),
            line(7.29, "oxygen recycling: 98% target"),
            line(7.57, "water recovery: 95% target"),
            line(8.14, ""),
            line(8.58, "habitat.md", "tool"),
            line(8.78, "+ Design radiation-shielded living quarters.", "add"),
            line(9, "life-support.md", "tool"),
            line(9.18, "+ Model a closed-loop water system.", "add"),
            line(9.49, ""),
            line(9.8, "Updated the preliminary plan.", "ok"),
            line(10.71, "julia --project check_life_support.jl", "shell"),
            line(11.3, "air supply: needs independent review", "ok"),
            line(12.02, "water budget: needs independent review", "ok"),
          ],
          [prompt(5.53, 6.1, 6.22, "Plan a self-sustaining Mars colony.")],
        ),
      ],
    ),
    terminal(
      "alien-signal — analysis",
      6.28,
      [1218, 507, 623, 421],
      [
        pane(0xb4cb85, "", [
          line(6.28, "dspsr -c 60 candidate.fil", "shell"),
          line(6.39, "==> listening for extraterrestrial signals <==", "dim"),
          line(6.51, "dedispersing radio telescope data"),
          line(7.06, "candidate 1420 MHz · reviewing spectrum", "ok"),
          line(7.72, "masking radio-frequency interference", "ok"),
          line(8.26, "folding candidate signal", "ok"),
          line(9.17, "candidate matches satellite telemetry", "ok"),
          line(10.68, "continuing the search"),
          line(12.13, "no confirmed alien signal"),
          line(14.5, "scanning next frequency"),
        ]),
      ],
    ),
    terminal(
      "climate-model — zsh",
      7.56,
      [974, 209, 744, 371],
      [
        pane(0x9db9ec, "❯ ", [
          line(7.56, "cdo ensmean scenario_*.nc ensemble.nc", "shell"),
          line(7.74, "Loading climate model ensembles.", "dim"),
          line(8.06, "✓ ocean temperature loaded", "ok"),
          line(8.42, "✓ atmospheric fields loaded", "ok"),
          line(8.78, "⋯ calculating ensemble mean", "tool"),
          line(10.05, "✓ baseline scenario complete", "ok"),
          line(11.26, "✓ emissions scenario complete", "ok"),
          line(12.45, "✓ uncertainty bands calculated", "ok"),
          line(13.03, "Results ready for scientific review", "ok"),
        ]),
      ],
    ),
    terminal(
      "quantum-computer — zsh",
      8.06,
      [237, 189, 838, 453],
      [
        pane(0xe8a382, "❯ ", [
          line(8.06, "python qiskit_bell_test.py", "shell"),
          line(8.21, "Qiskit Aer · initializing simulator", "dim"),
          line(8.44, "Preparing 16 qubits", "tool"),
          line(8.77, "Applying Hadamard gates", "ok"),
          line(9.12, "Running error correction", "ok"),
          line(9.8, "Measuring quantum state", "warn"),
          line(10.15, "Simulation complete. Real hardware pending.", "ok"),
        ]),
      ],
    ),
    terminal(
      "cure-aging — opencode",
      8.51,
      [1128, 321, 664, 435],
      [
        pane(0xc9abde, "❯ ", [
          line(8.51, "opencode run 'Investigate cellular aging'", "shell"),
          line(8.67, "  Research · Literature", "tool"),
          line(8.95, "→ Read papers/senescence.md", "dim"),
          line(9.31, "→ Read studies/telomeres.md", "dim"),
          line(9.76, "← Write notes/research-plan.md", "tool"),
          line(10.14, "+ compare senolytic approaches", "add"),
          line(10.82, "$ python check_citations.py", "dim"),
          line(11.53, "Research plan needs expert review.", "ok"),
        ]),
      ],
    ),
    terminal(
      "time-machine — git",
      8.91,
      [509, 603, 819, 336],
      [
        pane(0xc9abde, "❯ ", [
          line(8.91, "git log --oneline --graph -7", "shell"),
          line(9.1, "* a627c9c Sketch closed timelike curves", "tool"),
          line(9.14, "* b3f7e91 Calculate energy requirements"),
          line(9.18, "* dc218fd Revisit causality paradox"),
          line(9.22, "* 4271a8b Add safety checklist"),
          line(9.26, "* 6193fc0 (tag: v0.1) Build a clock", "dim"),
        ]),
      ],
    ),
    terminal(
      "atlantis — sonar",
      9.27,
      [1284, 623, 585, 320],
      [
        pane(0x9db9ec, "", [
          line(9.27, "mbgrid -I survey.mb-1 -O seafloor", "shell"),
          line(9.5, "MB-System · Atlantic sonar survey", "dim"),
          line(9.73, "sector 01/08  ·  scanning"),
          line(10.14, "sector 03/08  ·  scanning"),
          line(10.77, "sector 05/08  ·  anomaly"),
          line(11.32, "sector 07/08  ·  mapping"),
          line(12.39, "sector 08/08  ·  complete", "ok"),
          line(12.97, "Atlantis: still not found", "ok"),
        ]),
      ],
    ),
    terminal(
      "universal-language — zsh",
      9.59,
      [66, 587, 701, 342],
      [
        pane(0xb4cb85, "❯ ", [
          line(9.59, "python align_corpus.py --model opus-mt", "shell"),
          line(9.69, "[INFO] Loading parallel corpus", "dim"),
          line(9.87, "[INFO] Aligning sentence pairs"),
          line(10.3, "[INFO] Evaluating translation quality"),
          line(11.12, "[INFO] Translation remains difficult.", "ok"),
        ]),
      ],
    ),
    terminal(
      "agi — training",
      9.88,
      [417, 167, 831, 416],
      [
        pane(0xa2d3b5, "❯ ", [
          line(9.88, "torchrun --nproc_per_node=4 train.py", "shell"),
          line(10.03, "initializing model...", "dim"),
          line(10.22, "loading a suspicious amount of data"),
          line(10.58, "✓ training loop started", "ok"),
          line(10.9, "checkpoint: curiosity  0.3"),
          line(11.26, "checkpoint: common sense  pending"),
          line(11.78, "still not generally intelligent", "ok"),
        ]),
      ],
    ),
    terminal(
      "multiverse — simulation",
      10.14,
      [678, 646, 907, 358],
      [
        pane(0x9db9ec, "", [
          line(10.14, "julia --project cosmology_ensemble.jl", "shell"),
          line(10.26, "[universe 01] initializing physics"),
          line(10.5, "[universe 02] adjusting constants"),
          line(10.77, "[universe 03] stars forming"),
          line(11.14, "[universe 04] life detected?"),
          line(11.65, "[universe 05] coffee discovered"),
          line(12.31, "[universe 06] simulation running"),
          line(13.07, "[universe 07] out of memory", "ok"),
          line(14.28, "[universe 08] still loading"),
        ]),
      ],
    ),
    terminal(
      "cure-cancer — research",
      10.38,
      [88, 148, 687, 241],
      [
        pane(0xa2d3b5, "", [
          line(10.38, "Rscript analyze_trials.R", "shell"),
          line(10.405000000000001, "Loading trial data in R", "ok"),
          line(10.440000000000001, "Comparing trial results", "tool"),
          line(10.475000000000001, "No universal cure identified", "dim"),
          line(10.510000000000002, ""),
          line(10.545000000000002, "Further research required"),
        ]),
      ],
    ),
    terminal(
      "volcano — simulation",
      10.61,
      [1048, 257, 742, 357],
      [
        pane(0x9db9ec, "", [
          line(10.61, "obspy-scan seismic/*.mseed", "shell"),
          line(10.635, "ObsPy · reading seismic stations", "tool"),
          line(10.765, "measuring ground deformation"),
          line(10.895, "elevated tremor detected", "warn"),
          line(11.025, "running eruption scenarios", "ok"),
          line(11.155, "forecast remains uncertain", "dim"),
        ]),
      ],
    ),
    terminal(
      "dinosaurs — genetics",
      10.82,
      [222, 466, 495, 411],
      [
        pane(0xe8a382, "", [
          line(10.82, "blastn -query ancient.fasta -db nt", "shell"),
          line(10.845, "BLASTN · ancient DNA search", "tool"),
          line(10.88, "Query: fossil fragment", "tool"),
          line(10.915000000000001, "Searching reference database"),
          line(10.950000000000001, "Filtering low-complexity regions"),
          line(10.985000000000001, "Top matches:", "tool"),
          line(11.020000000000001, "  modern bacteria"),
          line(11.055000000000001, "  environmental contamination"),
          line(11.09, "Checking sequence damage"),
          line(11.125, "No viable dinosaur DNA found", "dim"),
        ]),
      ],
    ),
    terminal(
      "world-hunger — plan",
      11.02,
      [1326, 605, 528, 270],
      [
        pane(0xb4cb85, "", [
          line(11.02, "julia --project food_supply.jl", "shell"),
          line(11.045, "REGION        STATUS", "tool"),
          line(11.12, "distribution  modeling", "ok"),
          line(11.195, "storage       modeling", "ok"),
          line(11.27, "transport     modeling", "ok"),
          line(11.345, "policy        needs review", "warn"),
        ]),
      ],
    ),
    terminal(
      "ocean-cleanup — robot",
      11.2,
      [144, 80, 801, 433],
      [
        pane(0xc9abde, "", [
          line(11.2, "ros2 launch cleanup_robot sim.launch.py", "shell"),
          line(11.225, "ROS 2 · ocean cleanup robot"),
          line(11.26, "Loading navigation and perception nodes", "tool"),
          line(11.295, "- detect all floating objects", "remove"),
          line(11.33, "- ignore marine life", "remove"),
          line(11.365, "+ classify floating plastics", "add"),
          line(11.4, "+ avoid marine animals", "add"),
          line(11.435, "+ plan route to collection point", "add"),
        ]),
      ],
    ),
    terminal(
      "dark-matter — detector",
      11.37,
      [1227, 91, 632, 229],
      [
        pane(0x9db9ec, "", [
          line(11.37, "root -l dark_matter_search.C", "shell"),
          line(11.395, "ROOT · scanning detector events", "tool"),
          line(11.584999999999999, "background noise filtered"),
          line(11.775, "no confirmed detection", "ok"),
        ]),
      ],
    ),
    terminal(
      "moon-base — construction",
      11.53,
      [319, 367, 743, 347],
      [
        pane(0xb4cb85, "", [
          line(11.53, "freecadcmd lunar_habitat.FCMacro", "shell"),
          line(11.555, "FreeCAD · lunar habitat design", "dim"),
          line(11.665, ""),
          line(11.775, "✓ select landing site", "ok"),
          line(11.885, "✓ estimate radiation shielding", "ok"),
          line(11.995, "· design dust-resistant airlock", "tool"),
        ]),
      ],
    ),
    terminal(
      "world-peace — plan",
      11.68,
      [935, 665, 742, 333],
      [
        pane(0xc9abde, "", [
          line(11.68, "cat world_peace.md", "shell"),
          line(11.705, "  WORLD PEACE", "tool"),
          line(11.74, ""),
          line(11.775, "  Step 1", "tool"),
          line(11.81, "  • Listen to everyone"),
          line(11.845, "  • Address underlying conflicts"),
          line(11.88, "  Open questions", "tool"),
          line(11.915000000000001, "  • Quite a few, actually.", "warn"),
        ]),
      ],
    ),
    terminal(
      "robot-chef — kitchen",
      11.82,
      [1465, 243, 417, 348],
      [
        pane(0xa2d3b5, "", [
          line(11.82, "ros2 launch chef kitchen.launch.py", "shell"),
          line(11.845, "preheating simulated oven", "ok"),
          line(11.965, "chopping virtual onions", "ok"),
          line(12.085, "adding salt carefully", "ok"),
          line(12.205, "WARNING: pan is on fire", "warn"),
          line(12.325000000000001, "resetting kitchen simulation", "ok"),
        ]),
      ],
    ),
    terminal(
      "black-hole — simulation",
      11.95,
      [749, 111, 723, 418],
      [
        pane(0x9db9ec, "", [
          line(11.95, "julia --project raytrace_blackhole.jl", "shell"),
          line(11.975, "┌─────────────────────────┐", "dim"),
          line(11.9785, "│  BLACK HOLE SIMULATOR   │", "tool"),
          line(11.982, "├─────────────────────────┤", "dim"),
          line(11.9855, "│ mass: 4 million suns    │"),
          line(11.988999999999999, "│ event horizon: present  │"),
          line(11.9925, "│ spaghettification: yes  │"),
          line(11.996, "└─────────────────────────┘", "dim"),
          line(11.9995, "simulation complete", "ok"),
        ]),
      ],
    ),
    terminal(
      "ancient-egypt — archaeology",
      12.07,
      [79, 576, 612, 371],
      [
        pane(0xe8a382, "", [
          line(12.07, "Rscript compare_inscriptions.R", "shell"),
          line(12.095, "Comparing inscription corpus in R", "tool"),
          line(12.13, "glyph 1: bird", "ok"),
          line(12.165000000000001, "glyph 2: water", "tool"),
          line(12.200000000000001, "glyph 3: sun", "warn"),
          line(12.235000000000001, "translation uncertain", "remove"),
          line(12.270000000000001, "consult an Egyptologist", "dim"),
        ]),
      ],
    ),
    terminal(
      "levitation — physics",
      12.18,
      [1204, 584, 567, 383],
      [
        pane(0xb4cb85, "", [
          line(12.18, "cat levitation-plan.json", "shell"),
          line(12.205, "{", "dim"),
          line(12.212, '  "method": "magnetic",', "tool"),
          line(12.219, '  "subject": "frog",', "tool"),
          line(12.226, '  "power": "a lot",'),
          line(12.233, '  "status": "theoretical",', "ok"),
          line(12.24, '  "safety_review": "required"', "ok"),
          line(12.247, ""),
          line(12.254, "", "warn"),
          line(12.261, "}", "dim"),
        ]),
      ],
    ),
    terminal(
      "coffee — optimization",
      12.29,
      [556, 313, 722, 322],
      [
        pane(0xb4cb85, "", [
          line(12.29, "Rscript brew_response_surface.R", "shell"),
          line(12.315, "Water  [||||||||||          92 C]", "ok"),
          line(12.3185, "Beans  [||||||||||||||      18 g]", "tool"),
          line(12.322, "Grind: medium-fine", "dim"),
          line(12.3255, "BREW     TIME    YIELD", "tool"),
          line(12.328999999999999, "espresso 28s     36g"),
          line(12.3325, "filter   3min    300g"),
          line(12.336, "human    awake   pending", "dim"),
        ]),
      ],
    ),
    terminal(
      "wormholes — physics",
      12.39,
      [1390, 112, 468, 259],
      [
        pane(0x9db9ec, "", [
          line(12.39, "sage wormhole_metric.sage", "shell"),
          line(12.415000000000001, "checking spacetime metric", "tool"),
          line(12.450000000000001, "[====================]", "ok"),
          line(12.485000000000001, "exotic matter: not found"),
        ]),
      ],
    ),
    terminal(
      "robot-uprising — safety",
      12.49,
      [383, 689, 767, 280],
      [
        pane(0xe8a382, "", [
          line(12.49, "ros2 launch safety_monitor test.launch.py", "shell"),
          line(12.515, "✓ follow human instructions", "tool"),
          line(12.55, "✓ avoid harming humans", "dim"),
          line(12.585, "✓ locate emergency stop", "tool"),
          line(12.620000000000001, "3 checks passed in simulation"),
        ]),
      ],
    ),
    terminal(
      "dreams — decoder",
      12.58,
      [993, 56, 814, 193],
      [
        pane(0xc9abde, "", [
          line(12.58, "Rscript analyze_sleep_study.R", "shell"),
          line(12.605, "✓ load sleep study data", "ok"),
          line(12.64, "✓ compare REM recordings", "ok"),
          line(12.675, "◌ analyzing dream reports", "tool"),
          line(12.71, "⋯ interpretation: uncertain", "warn"),
        ]),
      ],
    ),
    terminal(
      "weather-control — zsh",
      12.67,
      [59, 233, 513, 303],
      [
        pane(0xa2d3b5, "", [
          line(12.67, "cdo sinfo forecast.nc", "shell"),
          line(12.695, "FORECAST          STATUS", "tool"),
          line(12.707, "rain              likely"),
          line(12.719, "sunshine          possible", "ok"),
          line(12.731, "control           unavailable"),
          line(12.743, "umbrella          recommended"),
        ]),
      ],
    ),
    terminal(
      "teleportation — physics",
      12.75,
      [1298, 455, 581, 379],
      [
        pane(0x9db9ec, "", [
          line(12.75, "python qiskit_teleportation.py", "shell"),
          line(12.775, "Qiskit Aer · preparing qubits", "dim"),
          line(12.793000000000001, "[===============     ]", "tool"),
          line(12.811, "transmitting quantum state, not a person", "ok"),
        ]),
      ],
    ),
    terminal(
      "fanout supervisor — zsh",
      12.83,
      [675, 452, 785, 244],
      [
        pane(0xa2d3b5, "", [
          line(12.83, "just watch --all", "shell"),
          line(12.84, "Attached to 32 terminal sessions.", "ok"),
          line(12.85, "24 workers active  ·  48 jobs queued"),
          line(12.88, ""),
          line(12.9, "", "progress"),
          line(12.94, "fusion → plasma  ·  ETA unknown", "dim"),
        ]),
        pane(0x9db9ec, "", [
          line(12.83, "log stream --style compact", "shell"),
          line(12.86, "[runner] launching moon base", "dim"),
          line(12.91, "[riemann] proof still pending", "ok"),
          line(13.03, "WindowServer unresponsive", "warn"),
          line(13.13, "panic: watchdog timeout", "remove"),
        ]),
      ],
    ),
  ],
  raises: [
    { at: 6.56, id: 0 },
    { at: 7.35, id: 1 },
    { at: 8.32, id: 2 },
    { at: 9.16, id: 3 },
    { at: 10.04, id: 0 },
  ],
  points: [
    { at: 0, x: 421, y: 447 },
    { at: 0.25, x: 614, y: 452 },
    { at: 1.37, x: 622, y: 459 },
    { at: 1.64, x: 637, y: 460 },
    { at: 1.84, x: 980, y: 294 },
    { at: 2.06, x: 1275, y: 433 },
    { at: 2.79, x: 1263, y: 433 },
    { at: 2.99, x: 1268, y: 166 },
    { at: 3.32, x: 1360, y: 104 },
    { at: 3.46, x: 1360, y: 104 },
    { at: 3.72, x: 919, y: 630 },
    { at: 4.41, x: 918, y: 632 },
    { at: 4.71, x: 930, y: 803 },
    { at: 5.1, x: 923, y: 809 },
    { at: 5.27, x: 645, y: 488 },
    { at: 5.5, x: 576, y: 512 },
    { at: 5.76, x: 548, y: 736 },
    { at: 6.08, x: 554, y: 739 },
    { at: 6.29, x: 744, y: 716 },
    { at: 6.55, x: 410, y: 105 },
    { at: 6.62, x: 410, y: 105 },
    { at: 6.78, x: 848, y: 421 },
    { at: 6.96, x: 801, y: 421 },
    { at: 7.19, x: 795, y: 422 },
    { at: 7.38, x: 1434, y: 167 },
    { at: 7.45, x: 1434, y: 167 },
    { at: 7.76, x: 1401, y: 296 },
    { at: 8.12, x: 1073, y: 378 },
    { at: 8.5, x: 1081, y: 911 },
    { at: 8.59, x: 1081, y: 911 },
    { at: 8.98, x: 1110, y: 909 },
    { at: 9.32, x: 452, y: 951 },
    { at: 9.38, x: 452, y: 951 },
    { at: 9.64, x: 539, y: 720 },
    { at: 10.23, x: 555, y: 724 },
    { at: 10.86, x: 989, y: 757 },
    { at: 11.22, x: 1195, y: 630 },
    { at: 11.65, x: 1197, y: 624 },
    { at: 12.14, x: 615, y: 975 },
    { at: 12.4, x: 607, y: 971 },
    { at: 12.67, x: 925, y: 886 },
    { at: 13, x: 926, y: 888 },
    { at: 13.36, x: 1128, y: 602 },
  ],
  drags: [
    { window: 1, start: 2.99, end: 3.32, grab: [1268, 166], delta: [92, -62] },
    { window: 3, start: 5.27, end: 5.5, grab: [645, 488], delta: [-69, 24] },
  ],
};
