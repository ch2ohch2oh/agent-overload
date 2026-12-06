import Foundation
import CoreGraphics

enum Tone {
    case plain, dim, shell, ask, tool, add, remove, ok, warn, progress
}

struct Line {
    let at: Double
    let value: String
    let tone: Tone

    init(_ at: Double, _ value: String, _ tone: Tone = .plain) {
        self.at = at
        self.value = value
        self.tone = tone
    }
}

struct Prompt {
    let start: Double
    let ready: Double
    let end: Double
    let value: String

    init(_ start: Double, _ ready: Double, _ end: Double, _ value: String) {
        self.start = start
        self.ready = ready
        self.end = end
        self.value = value
    }

    func typed(_ t: Double) -> String {
        let p = max(0, min(1, (t - start) / (ready - start)))
        let n = Int(p * Double(value.count) + 0.16 * sin(p * 26))
        return String(value.prefix(max(0, n)))
    }
}

struct Pane {
    let color: UInt32
    let lines: [Line]
    let prompts: [Prompt]
    let input: String

    init(_ color: UInt32, _ lines: [Line], _ prompts: [Prompt] = [], input: String = "") {
        self.color = color
        self.lines = lines
        self.prompts = prompts
        self.input = input
    }

    func history(_ t: Double) -> [Line] {
        let sent = prompts.filter { $0.end <= t }.map { Line($0.end, $0.value, .ask) }
        return (lines.filter { $0.at <= t } + sent).sorted { $0.at < $1.at }
    }
}

struct TerminalWindow {
    let title: String
    let birth: Double
    let rect: CGRect
    let panes: [Pane]

    init(_ title: String, _ birth: Double, _ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat, _ panes: [Pane]) {
        self.title = title
        self.birth = birth
        self.rect = CGRect(x: x, y: y, width: w, height: h)
        self.panes = panes
    }
}

let mint: UInt32 = 0xa2d3b5
let peach: UInt32 = 0xe8a382
let blue: UInt32 = 0x9db9ec
let mauve: UInt32 = 0xc9abde
let lime: UInt32 = 0xb4cb85

let openingTerminals = [
    TerminalWindow("riemann — codex", -1, 93, 88, 1164, 819, [
        Pane(mint, [
            Line(-18, "riemann on explore/zeros", .dim),
            Line(-17, "codex resume --last", .shell),
            Line(-16, ""),
            Line(-15, "╭──────────────────────────────────────────╮", .dim),
            Line(-14, "│  >_ OpenAI Codex                         │", .plain),
            Line(-13, "│     ~/research/riemann                   │", .dim),
            Line(-12, "╰──────────────────────────────────────────╯", .dim),
            Line(-11, ""),
            Line(-10, "Prove the Riemann hypothesis.", .ask),
            Line(-9, ""),
            Line(-8, "• I’ll investigate the nontrivial zeros."),
            Line(-7, "  └ Read notes/explicit_formula.md", .dim),
            Line(-5, "  └ Search literature for zero-free regions", .dim),
            Line(-4, ""),
            Line(-3, "The critical line is Re(s) = 1/2."),
            Line(0.09, "Numerical evidence is not a proof."),
            Line(0.20, ""),
            Line(1.40, ""),
            Line(1.61, "• I’ll test a spectral approach to the zeros."),
            Line(1.91, "  └ Edited notes/hilbert_polya.md", .tool),
            Line(2.13, ""),
            Line(2.30, "    − Assume the operator is self-adjoint", .remove),
            Line(2.47, "    + Investigate self-adjoint candidates", .add),
            Line(2.73, ""),
            Line(3.20, "  └ Added a check for known zeros", .tool),
            Line(4.20, "  └ Running numerical verification", .tool),
            Line(5.06, "     First 100 zeros agree", .ok),
            Line(5.48, ""),
            Line(6.02, "The proof still needs a rigorous argument."),
            Line(6.18, ""),
            Line(7.28, ""),
            Line(7.52, "  └ Running higher-precision checks", .tool),
            Line(8.12, "     zeros 1–100 ............ [ 44%]", .dim),
            Line(8.68, "     precision checks ....... [ 84%]", .dim),
            Line(9.40, "     symmetry checks ........ [100%]", .dim),
            Line(10.18, "     Numerical checks passed", .ok),
            Line(10.46, ""),
            Line(10.74, "• No proof yet. I’ll examine the assumptions."),
            Line(11.20, "  └ Read notes/open_questions.md", .tool),
            Line(11.44, "     Self-adjointness remains unproven.", .dim),
            Line(11.92, ""),
            Line(12.27, "  notes/hilbert_polya.md  | 8 ++++++--", .dim),
            Line(12.55, "  scripts/check_zeros.sage  | 9 +++++++++", .dim),
            Line(12.96, "  2 files changed", .dim),
            Line(13.53, ""),
            Line(14.23, "• The conjecture remains open."),
            Line(14.41, "")
        ], [Prompt(0.41, 1.25, 1.36, "Explore a spectral approach to the zeros."),
            Prompt(6.82, 7.14, 7.25, "Check the numerical evidence.")], input: "› "),
        Pane(mint, [
            Line(-10, "sage check_zeros.sage --bits 100", .shell),
            Line(-9, "checking nontrivial zeta zeros", .plain),
            Line(-8, ""),
            Line(-7, "________ critical line check ________", .dim),
            Line(-6, "first zero: 14.1347251417i", .remove),
            Line(-5, "Re(s) = 0.5000000000", .remove),
            Line(-4, "100 zeros verified numerically", .warn),
            Line(-3, ""),
            Line(-2, "git status --short", .shell),
            Line(-1, " M notes/hilbert_polya.md", .dim),
            Line(4.25, ""),
            Line(4.34, "sage check_zeros.sage --bits 200", .shell),
            Line(4.61, "checking zeros..."),
            Line(5.05, "..........             [100%]"),
            Line(5.21, "100 zeros verified", .ok),
            Line(7.47, ""),
            Line(7.56, "sage check_symmetry.sage", .shell),
            Line(8.18, "...................     [ 44%]"),
            Line(8.72, ".................       [ 84%]"),
            Line(9.43, ".......                 [100%]"),
            Line(10.24, "symmetry checks passed", .ok),
            Line(14.95, ""),
            Line(15.72, "git status --short", .shell),
            Line(15.91, " M notes/hilbert_polya.md", .dim),
            Line(16.10, " M scripts/check_zeros.sage", .dim)
        ], input: "❯ "),
        Pane(mint, [
            Line(6.57, "cat notes/open_questions.md", .shell),
            Line(6.71, " Hilbert–Pólya approach", .dim),
            Line(6.91, " Self-adjoint operator?", .dim),
            Line(7.10, " Spectral correspondence?", .dim),
            Line(7.43, ""),
            Line(9.81, "rg self-adjoint notes/", .shell),
            Line(10.13, "notes/hilbert_polya.md: candidate operator", .tool),
            Line(10.40, "- assume self-adjointness", .remove),
            Line(10.56, "+ establish domain and boundary conditions", .add),
            Line(10.72, "+ prove self-adjointness", .add),
            Line(12.10, ""),
            Line(12.42, "git diff --check", .shell)
        ], input: "❯ ")
    ]),
    TerminalWindow("linux-in-rust — claude", 1.71, 791, 150, 963, 743, [
        Pane(peach, [
            Line(-12, "claude --continue", .shell),
            Line(-11, ""),
            Line(-10, "▐▛███▜▌  Claude Code", .tool),
            Line(-9, "▝▜███▛▘  ~/dev/linux-in-rust", .dim),
            Line(-8, "  ▘▘ ▝▝", .tool),
            Line(-7, ""),
            Line(-6, "Rewrite Linux in Rust.", .ask),
            Line(-5, ""),
            Line(-4, "● Read(kernel/sched/core.c)", .tool),
            Line(-3, "  ⎿ Read 116 lines", .dim),
            Line(-2, "● Read(rust/kernel/task.rs)", .tool),
            Line(-1, ""),
            Line(0.70, "The scheduler has a few moving parts."),
            Line(1.30, "Let’s start with the task abstraction."),
            Line(1.58, ""),
            Line(2.86, ""),
            Line(3.05, "● Update(rust/kernel/task.rs)", .tool),
            Line(3.35, "  ⎿ Added 4 lines, removed 2 lines", .dim),
            Line(3.63, "    + pub struct Task {", .add),
            Line(3.86, "    +   state: TaskState,", .add),
            Line(4.18, "    + }", .add),
            Line(4.52, ""),
            Line(4.94, "● Write(rust/kernel/scheduler.rs)", .tool),
            Line(5.48, "  ⎿ Wrote 34 lines", .dim),
            Line(6.02, "● Bash(cargo test -p scheduler)", .tool),
            Line(7.32, "  ⎿ running scheduler unit tests", .dim),
            Line(7.88, "     ✓ task state transitions", .ok),
            Line(8.14, "     ✓ round-robin queue", .ok),
            Line(8.52, "     ✓ idle task selection", .ok),
            Line(8.84, "     3 passed (2.6s)", .ok),
            Line(9.25, ""),
            Line(9.84, "The prototype compiles. Linux is still enormous."),
            Line(10.06, ""),
            Line(12.18, "● Bash(cargo clippy)", .tool),
            Line(12.45, "  ⎿ checking kernel prototype", .dim),
            Line(13.69, "     0 errors, 0 warnings", .ok),
            Line(14.36, ""),
            Line(15.05, "Next: memory management.")
        ], [Prompt(1.95, 2.57, 2.76, "Start with a Rust scheduler prototype.")], input: "❯ "),
        Pane(blue, [
            Line(-12, "cargo build -p kernel", .shell),
            Line(-11, ""),
            Line(-10, "  Compiling kernel v0.1.0", .ok),
            Line(-9, ""),
            Line(-8, "  target: aarch64-unknown-none", .tool),
            Line(-7, "  profile: development", .dim),
            Line(-6, ""),
            Line(0.25, "14:38:44  building scheduler"),
            Line(1.52, "14:38:45  checking task state"),
            Line(3.58, "14:38:47  compiled scheduler", .ok),
            Line(3.68, "  rust/kernel/scheduler.rs", .dim),
            Line(5.22, "14:38:49  checking memory"),
            Line(6.56, "14:38:51  building drivers"),
            Line(7.94, "14:38:52  linking kernel"),
            Line(8.65, "14:38:53  build in progress"),
            Line(10.96, "14:38:55  running tests"),
            Line(13.24, "14:38:57  tests in progress"),
            Line(15.20, "14:38:59  prototype ready")
        ])
    ]),
    TerminalWindow("fusion-reactor — gemini", 3.42, 276, 350, 1098, 648, [
        Pane(blue, [
            Line(-8, "gemini --resume latest", .shell),
            Line(-7, ""),
            Line(-6, "✦ Gemini CLI", .tool),
            Line(-5, "  ~/research/fusion", .dim),
            Line(-4, ""),
            Line(-3, "Design a net-positive fusion reactor.", .ask),
            Line(-2, "╭─ read_file: reactor/plasma.yaml", .tool),
            Line(-1, "╰─ tokamak parameters loaded", .dim),
            Line(0.64, ""),
            Line(1.73, "The plasma needs stable confinement."),
            Line(2.49, "A simulation is not a working reactor."),
            Line(2.78, ""),
            Line(4.45, ""),
            Line(4.64, "✦ I’ll simulate the magnetic field."),
            Line(5.06, "  Shell: mpirun -n 24 ./plasma_solver input.h5", .tool),
            Line(5.79, ""),
            Line(6.12, "  Solving magnetohydrodynamics", .dim),
            Line(8.46, "  Checking plasma stability…", .dim),
            Line(12.19, "  Writing confinement report", .tool),
            Line(13.45, "✦ Simulation complete. Review assumptions.", .ok),
            Line(14.18, "  Report saved to artifacts/plasma-report.txt", .dim),
            Line(15.59, "")
        ], [Prompt(3.57, 4.25, 4.42, "Simulate a stable plasma configuration.")], input: "> "),
        Pane(lime, [
            Line(4.68, "mpirun -n 24 ./plasma_solver input.h5", .shell),
            Line(4.82, "tokamak mesh · 96,000 cells", .dim),
            Line(5.12, "spawning solver pool (24)", .dim),
            Line(5.35, ""),
            Line(5.42, "", .progress),
            Line(10.18, "computing magnetic equilibrium", .dim),
            Line(12.65, "exporting confinement report", .dim),
            Line(13.45, "simulation complete · review required", .ok)
        ])
    ]),
    TerminalWindow("mars-colony — aider", 5.19, 118, 473, 952, 504, [
        Pane(mauve, [
            Line(5.19, "aider habitat.md life-support.md", .shell),
            Line(5.29, "Aider · project: mars-colony", .tool),
            Line(5.40, "Mapping habitat modules", .dim),
            Line(5.54, "Added habitat.md to the chat.", .dim),
            Line(5.70, "Added life-support.md to the chat.", .dim),
            Line(5.78, ""),
            Line(6.46, ""),
            Line(6.66, "I’ll estimate the colony’s needs."),
            Line(6.97, "julia --project habitat_budget.jl --crew 100", .shell),
            Line(7.29, "oxygen recycling: 98% target"),
            Line(7.57, "water recovery: 95% target"),
            Line(8.14, ""),
            Line(8.58, "habitat.md", .tool),
            Line(8.78, "+ Design radiation-shielded living quarters.", .add),
            Line(9.00, "life-support.md", .tool),
            Line(9.18, "+ Model a closed-loop water system.", .add),
            Line(9.49, ""),
            Line(9.80, "Updated the preliminary plan.", .ok),
            Line(10.71, "julia --project check_life_support.jl", .shell),
            Line(11.30, "air supply: needs independent review", .ok),
            Line(12.02, "water budget: needs independent review", .ok)
        ], [Prompt(5.53, 6.10, 6.22, "Plan a self-sustaining Mars colony.")], input: "> ")
    ]),
    TerminalWindow("alien-signal — analysis", 6.28, 1218, 507, 623, 421, [
        Pane(lime, [
            Line(6.28, "dspsr -c 60 candidate.fil", .shell),
            Line(6.39, "==> listening for extraterrestrial signals <==", .dim),
            Line(6.51, "dedispersing radio telescope data"),
            Line(7.06, "candidate 1420 MHz · reviewing spectrum", .ok),
            Line(7.72, "masking radio-frequency interference", .ok),
            Line(8.26, "folding candidate signal", .ok),
            Line(9.17, "candidate matches satellite telemetry", .ok),
            Line(10.68, "continuing the search"),
            Line(12.13, "no confirmed alien signal"),
            Line(14.50, "scanning next frequency")
        ])
    ]),
    TerminalWindow("climate-model — zsh", 7.56, 974, 209, 744, 371, [
        Pane(blue, [
            Line(7.56, "cdo ensmean scenario_*.nc ensemble.nc", .shell),
            Line(7.74, "Loading climate model ensembles.", .dim),
            Line(8.06, "✓ ocean temperature loaded", .ok),
            Line(8.42, "✓ atmospheric fields loaded", .ok),
            Line(8.78, "⋯ calculating ensemble mean", .tool),
            Line(10.05, "✓ baseline scenario complete", .ok),
            Line(11.26, "✓ emissions scenario complete", .ok),
            Line(12.45, "✓ uncertainty bands calculated", .ok),
            Line(13.03, "Results ready for scientific review", .ok)
        ], input: "❯ ")
    ]),
    TerminalWindow("quantum-computer — zsh", 8.06, 237, 189, 838, 453, [
        Pane(peach, [
            Line(8.06, "python qiskit_bell_test.py", .shell),
            Line(8.21, "Qiskit Aer · initializing simulator", .dim),
            Line(8.44, "Preparing 16 qubits", .tool),
            Line(8.77, "Applying Hadamard gates", .ok),
            Line(9.12, "Running error correction", .ok),
            Line(9.80, "Measuring quantum state", .warn),
            Line(10.15, "Simulation complete. Real hardware pending.", .ok)
        ], input: "❯ ")
    ]),
    TerminalWindow("cure-aging — opencode", 8.51, 1128, 321, 664, 435, [
        Pane(mauve, [
            Line(8.51, "opencode run 'Investigate cellular aging'", .shell),
            Line(8.67, "  Research · Literature", .tool),
            Line(8.95, "→ Read papers/senescence.md", .dim),
            Line(9.31, "→ Read studies/telomeres.md", .dim),
            Line(9.76, "← Write notes/research-plan.md", .tool),
            Line(10.14, "+ compare senolytic approaches", .add),
            Line(10.82, "$ python check_citations.py", .dim),
            Line(11.53, "Research plan needs expert review.", .ok)
        ], input: "❯ ")
    ]),
    TerminalWindow("time-machine — git", 8.91, 509, 603, 819, 336, [
        Pane(mauve, [
            Line(8.91, "git log --oneline --graph -7", .shell),
            Line(9.10, "* a627c9c Sketch closed timelike curves", .tool),
            Line(9.14, "* b3f7e91 Calculate energy requirements"),
            Line(9.18, "* dc218fd Revisit causality paradox"),
            Line(9.22, "* 4271a8b Add safety checklist"),
            Line(9.26, "* 6193fc0 (tag: v0.1) Build a clock", .dim)
        ], input: "❯ ")
    ]),
    TerminalWindow("atlantis — sonar", 9.27, 1284, 623, 585, 320, [
        Pane(blue, [
            Line(9.27, "mbgrid -I survey.mb-1 -O seafloor", .shell),
            Line(9.50, "MB-System · Atlantic sonar survey", .dim),
            Line(9.73, "sector 01/08  ·  scanning"),
            Line(10.14, "sector 03/08  ·  scanning"),
            Line(10.77, "sector 05/08  ·  anomaly"),
            Line(11.32, "sector 07/08  ·  mapping"),
            Line(12.39, "sector 08/08  ·  complete", .ok),
            Line(12.97, "Atlantis: still not found", .ok)
        ])
    ]),
    TerminalWindow("universal-language — zsh", 9.59, 66, 587, 701, 342, [
        Pane(lime, [
            Line(9.59, "python align_corpus.py --model opus-mt", .shell),
            Line(9.69, "[INFO] Loading parallel corpus", .dim),
            Line(9.87, "[INFO] Aligning sentence pairs"),
            Line(10.30, "[INFO] Evaluating translation quality"),
            Line(11.12, "[INFO] Translation remains difficult.", .ok)
        ], input: "❯ ")
    ]),
    TerminalWindow("agi — training", 9.88, 417, 167, 831, 416, [
        Pane(mint, [
            Line(9.88, "torchrun --nproc_per_node=4 train.py", .shell),
            Line(10.03, "initializing model...", .dim),
            Line(10.22, "loading a suspicious amount of data"),
            Line(10.58, "✓ training loop started", .ok),
            Line(10.90, "checkpoint: curiosity  0.3"),
            Line(11.26, "checkpoint: common sense  pending"),
            Line(11.78, "still not generally intelligent", .ok)
        ], input: "❯ ")
    ]),
    TerminalWindow("multiverse — simulation", 10.14, 678, 646, 907, 358, [
        Pane(blue, [
            Line(10.14, "julia --project cosmology_ensemble.jl", .shell),
            Line(10.26, "[universe 01] initializing physics"),
            Line(10.50, "[universe 02] adjusting constants"),
            Line(10.77, "[universe 03] stars forming"),
            Line(11.14, "[universe 04] life detected?"),
            Line(11.65, "[universe 05] coffee discovered"),
            Line(12.31, "[universe 06] simulation running"),
            Line(13.07, "[universe 07] out of memory", .ok),
            Line(14.28, "[universe 08] still loading")
        ])
    ])
]

struct Raise {
    let at: Double
    let id: Int
    init(_ at: Double, _ id: Int) { self.at = at; self.id = id }
}

let raises = [
    Raise(6.56, 0), Raise(7.35, 1), Raise(8.32, 2), Raise(9.16, 3),
    Raise(10.04, 0)
]

struct Pointer {
    let at: Double
    let point: CGPoint
    init(_ at: Double, _ x: CGFloat, _ y: CGFloat) {
        self.at = at
        self.point = CGPoint(x: x, y: y)
    }
}

let freezeDesktopAt = 13.20
let fadeOutStartAt = 13.60
let fadeOutEndAt = 14.15

let points: [Pointer] = [
    Pointer(0, 421, 447), Pointer(0.25, 614, 452), Pointer(1.37, 622, 459),
    Pointer(1.64, 637, 460), Pointer(1.84, 980, 294), Pointer(2.06, 1275, 433),
    Pointer(2.79, 1263, 433), Pointer(2.99, 1268, 166), Pointer(3.32, 1360, 104),
    Pointer(3.46, 1360, 104), Pointer(3.72, 919, 630), Pointer(4.41, 918, 632), Pointer(4.71, 930, 803),
    Pointer(5.10, 923, 809), Pointer(5.27, 645, 488), Pointer(5.50, 576, 512),
    Pointer(5.76, 548, 736), Pointer(6.08, 554, 739),
    Pointer(6.29, 744, 716), Pointer(6.55, 410, 105), Pointer(6.62, 410, 105),
    Pointer(6.78, 848, 421), Pointer(6.96, 801, 421), Pointer(7.19, 795, 422),
    Pointer(7.38, 1434, 167), Pointer(7.45, 1434, 167), Pointer(7.76, 1401, 296),
    Pointer(8.12, 1073, 378), Pointer(8.50, 1081, 911), Pointer(8.59, 1081, 911),
    Pointer(8.98, 1110, 909), Pointer(9.32, 452, 951), Pointer(9.38, 452, 951),
    Pointer(9.64, 539, 720), Pointer(10.23, 555, 724), Pointer(10.86, 989, 757),
    Pointer(11.22, 1195, 630), Pointer(11.65, 1197, 624), Pointer(12.14, 615, 975),
    Pointer(12.40, 607, 971), Pointer(12.67, 925, 886), Pointer(13.00, 926, 888),
    Pointer(13.36, 1128, 602)
]

struct WindowDrag {
    let window: Int
    let start: Double
    let end: Double
    let grab: CGPoint
    let delta: CGSize

    func offset(at time: Double) -> CGSize {
        let movement = ease((time - start) / (end - start))
        return CGSize(width: delta.width * movement, height: delta.height * movement)
    }
}

let drags = [
    WindowDrag(window: 1, start: 2.99, end: 3.32, grab: CGPoint(x: 1268, y: 166),
               delta: CGSize(width: 92, height: -62)),
    WindowDrag(window: 3, start: 5.27, end: 5.50, grab: CGPoint(x: 645, y: 488),
               delta: CGSize(width: -69, height: 24))
]

struct WorkerLaunch {
    let title: String
    let at: Double
    let rect: CGRect
    let accent: UInt32
    let command: String
    let output: [(String, Tone)]
    let cadence: Double

    init(_ title: String, _ at: Double, _ x: CGFloat, _ y: CGFloat, _ width: CGFloat, _ height: CGFloat,
         _ accent: UInt32, _ command: String, _ output: [(String, Tone)], cadence: Double = 0.035) {
        self.title = title
        self.at = at
        self.rect = CGRect(x: x, y: y, width: width, height: height)
        self.accent = accent
        self.command = command
        self.output = output
        self.cadence = cadence
    }

    var terminal: TerminalWindow {
        let entries = [Line(at, command, .shell)] + output.enumerated().map { index, row in
            Line(at + 0.025 + Double(index) * cadence, row.0, row.1)
        }
        return TerminalWindow(title, at, rect.minX, rect.minY, rect.width, rect.height,
                              [Pane(accent, entries)])
    }
}

let launches: [WorkerLaunch] = [
    WorkerLaunch("cure-cancer — research", 10.38, 88, 148, 687, 241, mint, "Rscript analyze_trials.R",
                 [("Loading trial data in R", .ok), ("Comparing trial results", .tool),
                  ("No universal cure identified", .dim), ("", .plain),
                  ("Further research required", .plain)]),
    WorkerLaunch("volcano — simulation", 10.61, 1048, 257, 742, 357, blue, "obspy-scan seismic/*.mseed",
                 [("ObsPy · reading seismic stations", .tool),
                  ("measuring ground deformation", .plain),
                  ("elevated tremor detected", .warn),
                  ("running eruption scenarios", .ok),
                  ("forecast remains uncertain", .dim)], cadence: 0.13),
    WorkerLaunch("dinosaurs — genetics", 10.82, 222, 466, 495, 411, peach, "blastn -query ancient.fasta -db nt",
                 [("BLASTN · ancient DNA search", .tool), ("Query: fossil fragment", .tool),
                  ("Searching reference database", .plain), ("Filtering low-complexity regions", .plain),
                  ("Top matches:", .tool), ("  modern bacteria", .plain),
                  ("  environmental contamination", .plain), ("Checking sequence damage", .plain),
                  ("No viable dinosaur DNA found", .dim)]),
    WorkerLaunch("world-hunger — plan", 11.02, 1326, 605, 528, 270, lime, "julia --project food_supply.jl",
                 [("REGION        STATUS", .tool), ("distribution  modeling", .ok),
                  ("storage       modeling", .ok), ("transport     modeling", .ok),
                  ("policy        needs review", .warn)], cadence: 0.075),
    WorkerLaunch("ocean-cleanup — robot", 11.20, 144, 80, 801, 433, mauve, "ros2 launch cleanup_robot sim.launch.py",
                 [("ROS 2 · ocean cleanup robot", .plain),
                  ("Loading navigation and perception nodes", .tool),
                  ("- detect all floating objects", .remove), ("- ignore marine life", .remove),
                  ("+ classify floating plastics", .add), ("+ avoid marine animals", .add),
                  ("+ plan route to collection point", .add)]),
    WorkerLaunch("dark-matter — detector", 11.37, 1227, 91, 632, 229, blue, "root -l dark_matter_search.C",
                 [("ROOT · scanning detector events", .tool),
                  ("background noise filtered", .plain),
                  ("no confirmed detection", .ok)], cadence: 0.19),
    WorkerLaunch("moon-base — construction", 11.53, 319, 367, 743, 347, lime, "freecadcmd lunar_habitat.FCMacro",
                 [("FreeCAD · lunar habitat design", .dim), ("", .plain),
                  ("✓ select landing site", .ok),
                  ("✓ estimate radiation shielding", .ok),
                  ("· design dust-resistant airlock", .tool)], cadence: 0.11),
    WorkerLaunch("world-peace — plan", 11.68, 935, 665, 742, 333, mauve, "cat world_peace.md",
                 [("  WORLD PEACE", .tool), ("", .plain),
                  ("  Step 1", .tool), ("  • Listen to everyone", .plain),
                  ("  • Address underlying conflicts", .plain),
                  ("  Open questions", .tool), ("  • Quite a few, actually.", .warn)]),
    WorkerLaunch("robot-chef — kitchen", 11.82, 1465, 243, 417, 348, mint, "ros2 launch chef kitchen.launch.py",
                 [("preheating simulated oven", .ok),
                  ("chopping virtual onions", .ok),
                  ("adding salt carefully", .ok),
                  ("WARNING: pan is on fire", .warn),
                  ("resetting kitchen simulation", .ok)], cadence: 0.12),
    WorkerLaunch("black-hole — simulation", 11.95, 749, 111, 723, 418, blue, "julia --project raytrace_blackhole.jl",
                 [("┌─────────────────────────┐", .dim),
                  ("│  BLACK HOLE SIMULATOR   │", .tool),
                  ("├─────────────────────────┤", .dim),
                  ("│ mass: 4 million suns    │", .plain),
                  ("│ event horizon: present  │", .plain),
                  ("│ spaghettification: yes  │", .plain),
                  ("└─────────────────────────┘", .dim),
                  ("simulation complete", .ok)], cadence: 0.0035),
    WorkerLaunch("ancient-egypt — archaeology", 12.07, 79, 576, 612, 371, peach, "Rscript compare_inscriptions.R",
                 [("Comparing inscription corpus in R", .tool), ("glyph 1: bird", .ok),
                  ("glyph 2: water", .tool),
                  ("glyph 3: sun", .warn),
                  ("translation uncertain", .remove),
                  ("consult an Egyptologist", .dim)]),
    WorkerLaunch("levitation — physics", 12.18, 1204, 584, 567, 383, lime, "cat levitation-plan.json",
                 [("{", .dim), ("  \"method\": \"magnetic\",", .tool),
                  ("  \"subject\": \"frog\",", .tool), ("  \"power\": \"a lot\",", .plain),
                  ("  \"status\": \"theoretical\",", .ok), ("  \"safety_review\": \"required\"", .ok),
                  ("", .plain), ("", .warn), ("}", .dim)], cadence: 0.007),
    WorkerLaunch("coffee — optimization", 12.29, 556, 313, 722, 322, lime, "Rscript brew_response_surface.R",
                 [("Water  [||||||||||          92 C]", .ok),
                  ("Beans  [||||||||||||||      18 g]", .tool),
                  ("Grind: medium-fine", .dim),
                  ("BREW     TIME    YIELD", .tool),
                  ("espresso 28s     36g", .plain),
                  ("filter   3min    300g", .plain),
                  ("human    awake   pending", .dim)], cadence: 0.0035),
    WorkerLaunch("wormholes — physics", 12.39, 1390, 112, 468, 259, blue, "sage wormhole_metric.sage",
                 [("checking spacetime metric", .tool),
                  ("[====================]", .ok), ("exotic matter: not found", .plain)]),
    WorkerLaunch("robot-uprising — safety", 12.49, 383, 689, 767, 280, peach, "ros2 launch safety_monitor test.launch.py",
                 [("✓ follow human instructions", .tool),
                  ("✓ avoid harming humans", .dim),
                  ("✓ locate emergency stop", .tool),
                  ("3 checks passed in simulation", .plain)]),
    WorkerLaunch("dreams — decoder", 12.58, 993, 56, 814, 193, mauve, "Rscript analyze_sleep_study.R",
                 [("✓ load sleep study data", .ok),
                  ("✓ compare REM recordings", .ok),
                  ("◌ analyzing dream reports", .tool),
                  ("⋯ interpretation: uncertain", .warn)]),
    WorkerLaunch("weather-control — zsh", 12.67, 59, 233, 513, 303, mint, "cdo sinfo forecast.nc",
                 [("FORECAST          STATUS", .tool),
                  ("rain              likely", .plain),
                  ("sunshine          possible", .ok),
                  ("control           unavailable", .plain),
                  ("umbrella          recommended", .plain)], cadence: 0.012),
    WorkerLaunch("teleportation — physics", 12.75, 1298, 455, 581, 379, blue, "python qiskit_teleportation.py",
                 [("Qiskit Aer · preparing qubits", .dim),
                  ("[===============     ]", .tool),
                  ("transmitting quantum state, not a person", .ok)],
                 cadence: 0.018)
]

let supervisor = TerminalWindow("fanout supervisor — zsh", 12.83, 675, 452, 785, 244, [
    Pane(mint, [
        Line(12.83, "just watch --all", .shell),
        Line(12.84, "Attached to 32 terminal sessions.", .ok),
        Line(12.85, "24 workers active  ·  48 jobs queued"),
        Line(12.88, ""),
        Line(12.90, "", .progress),
        Line(12.94, "fusion → plasma  ·  ETA unknown", .dim)
    ]),
    Pane(blue, [
        Line(12.83, "log stream --style compact", .shell),
        Line(12.86, "[runner] launching moon base", .dim),
        Line(12.91, "[riemann] proof still pending", .ok),
        Line(13.03, "WindowServer unresponsive", .warn),
        Line(13.13, "panic: watchdog timeout", .remove)
    ])
])

let terminals = openingTerminals + launches.map(\.terminal) + [supervisor]
