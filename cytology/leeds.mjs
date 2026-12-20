// Links to the matching pages of The Histology Guide (University of Leeds) – real micrographs.
// Images there are © University of Leeds, all rights reserved, so we LINK to them and do not copy them.
const B = 'https://histology.leeds.ac.uk/home/';
const L = (t, p) => [t, B + p];
export const LEEDS = {
  'the-cell-and-its-chemistry': [L('The cell – introduction', 'cell/'), L('Organelles', 'cell/cell_organelles/')],
  'plasma-membrane-and-transport': [L('Plasma membrane', 'cell/plasma_membrane/'), L('Endo- and exocytosis', 'cell/endo-exo/')],
  'ribosomes-er-golgi-secretion': [L('Organelles (RER, Golgi)', 'cell/cell_organelles/'), L('Endo- and exocytosis', 'cell/endo-exo/')],
  'lysosomes-peroxisomes-mitochondria': [L('Organelles (mitochondria, lysosomes)', 'cell/cell_organelles/'), L('Pigments and storage', 'cell/cell_stor_pig/')],
  'cytoskeleton-centrioles-cilia': [L('Cytoskeleton', 'cell/cell_cytoskel/'), L('Actin filaments', 'cell/actin_filaments/'), L('Microtubules in cell division', 'cell/microtubules2/'), L('Cilia', 'tissue_types/epithelia/epi_cilia/')],
  'nucleus-chromatin-dna': [L('Nucleus', 'cell/nucleus/')],
  'cell-cycle-mitosis-meiosis': [L('Cell cycle', 'cell/cell_cycle/'), L('Mitosis', 'cell/mitosis/'), L('Meiosis', 'cell/meiosis/')],
  'epithelium-covering': [L('Simple epithelia', 'tissue_types/epithelia/epi_simple/'), L('Stratified epithelia', 'tissue_types/epithelia/epi_stratified/'), L('Pseudostratified', 'tissue_types/epithelia/epi_pseudo/'), L('Stratified cuboidal', 'tissue_types/epithelia/epi_strat_cuboidal/'), L('Transitional', 'tissue_types/epithelia/epi_transitional/'), L('Keratin', 'tissue_types/epithelia/epi_keratin/'), L('Classifying epithelia', 'tissue_types/epithelia/epithelia_classify/')],
  'cell-surfaces-and-junctions': [L('Specialisations of epithelia', 'tissue_types/epithelia/epi_specialisations/'), L('Microvilli', 'tissue_types/epithelia/epi_microvilli/'), L('Cilia', 'tissue_types/epithelia/epi_cilia/'), L('Epithelial cell junctions', 'tissue_types/epithelia/epi_cell_junctions/'), L('Tight junction', 'cell/tight_junction/'), L('Desmosomes and hemidesmosomes', 'cell/desmosome/')],
  'glandular-epithelium': [L('Epithelial glands', 'tissue_types/epithelia/epi_exocr_types/'), L('Goblet cells', 'tissue_types/epithelia/epi_goblet_cell/')],
  'connective-tissue-components': [L('Cells in connective tissue', 'tissue_types/connective/connective_cells/'), L('Fibroblasts', 'tissue_types/connective/connective_tissue_fibros/'), L('Macrophages, mast cells, plasma cells', 'tissue_types/connective/connective_phagocytes/'), L('Fibres', 'tissue_types/connective/connective_fibres/'), L('Elastin', 'tissue_types/connective/connective_elastin/'), L('Extracellular matrix', 'tissue_types/connective/connective_grounds/'), L('Basal lamina', 'tissue_types/connective/con_basal_lam/')],
  'types-of-connective-tissue': [L('Types of connective tissue', 'tissue_types/connective/connective_tissue_types/'), L('Loose and dense', 'tissue_types/connective/conn_loose_dense/'), L('Tendon', 'tissue_types/muscle/muscle_tendon/')],
  'adipose-tissue': [L('Adipocytes', 'tissue_types/connective/connective_adipocyte/')],
  'cartilage': [L('Cartilage', 'bone/cartilage/'), L('Types of cartilage', 'bone/cartilage_types/'), L('Cartilage of the trachea', 'bone/cartilage_trachea/'), L('Intervertebral disc', 'bone/cart_invert_disc/')],
  'bone': [L('Bone', 'bone/bone/'), L('Bone cells', 'bone/bone_cell_types/'), L('Types of bone', 'bone/bone_types/'), L('Ossification', 'bone/bone_ossify/')],
  'neurons-and-glia': [L('Neuron', 'tissue_types/nerves/nerve_neuron/'), L('CNS', 'tissue_types/nerves/nerves_cns/'), L('Nerve ganglia', 'tissue_types/nerves/nerves_ganglia/'), L('Supporting cells in the CNS', 'tissue_types/nerves/nerve_support_cell/')],
  'nerve-fibres-synapses-endings': [L('CNS and PNS', 'tissue_types/nerves/nerves_cns_pns/'), L('Schwann cells', 'tissue_types/nerves/nerve_pns/'), L('Synapses', 'tissue_types/nerves/nerves_synapses/'), L('Neuromuscular junction', 'tissue_types/muscle/muscle_nmjunct/')],
  'muscle-tissue': [L('Three types of muscle', 'tissue_types/muscle/three_muscle_types/'), L('Skeletal muscle', 'tissue_types/muscle/muscle_skeletal/'), L('Muscle ultrastructure (sarcomere)', 'tissue_types/muscle/muscle_sarcomere/'), L('Cardiac muscle', 'tissue_types/muscle/muscle_cardiac/'), L('Smooth muscle', 'tissue_types/muscle/muscle_smooth/'), L('Muscle cell junctions', 'tissue_types/muscle/muscle_cell_junctions/'), L('Muscle regeneration', 'tissue_types/muscle/muscle_regeneration/')],
  'blood': [L('Content of blood', 'blood/blood_content/'), L('Red blood cells', 'blood/blood_rbc/'), L('White blood cells', 'blood/blood_wbc/'), L('Platelets', 'blood/platelets/'), L('Mystery cells – self test', 'blood/wbc_identify_pg1/')],
  'hemopoiesis': [L('Haemopoiesis', 'blood/blood_haemo/')],
};
