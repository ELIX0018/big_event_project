<script setup>
import { ref, nextTick, computed } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Plus, Edit, Delete } from '@element-plus/icons-vue';
import ChannelSelect from '@/views/article/components/ChannelSelect.vue';
import ChapterEdit from '@/views/article/components/ChapterEdit.vue';

const emit = defineEmits(['add-article', 'edit-article']);
const props = defineProps({
    options: {
        type: Array,
        required: true
    },
    editData: {
        type: Object,
        default: null
    }
});

const drawer = ref(false);
const formRef = ref(null);
const chapterEditRef = ref(null);
const defaultForm = {
    title: '',
    cate_id: '',
    cover_img: ''
};
const formModel = ref({ ...defaultForm });
const imageUrl = ref('');
const currentArticleId = ref(null);

// 章节列表数据
const chapterList = ref([]);
const chapterCurrentPage = ref(1);
const chapterPageSize = ref(5);
const chapterTotal = ref(0);

const filterChapterList = computed(() => {
    chapterTotal.value = chapterList.value.length;
    const maxPage = Math.ceil(chapterTotal.value / chapterPageSize.value);
    if (chapterCurrentPage.value > maxPage) {
        chapterCurrentPage.value = maxPage > 0 ? maxPage : 1;
    }
    const start = (chapterCurrentPage.value - 1) * chapterPageSize.value;
    return chapterList.value.slice(start, start + chapterPageSize.value);
});

const handleChapterSizeChange = (newSize) => {
    chapterPageSize.value = newSize;
    chapterCurrentPage.value = 1;
};

const handleChapterPageChange = (newPage) => {
    chapterCurrentPage.value = newPage;
};

const open = (row = null) => {
    drawer.value = true;
    imageUrl.value = '';
    chapterList.value = [];
    chapterCurrentPage.value = 1;
    
    if (formRef.value) {
        formRef.value.clearValidate();
    }

    if (row?.id) {
        currentArticleId.value = row.id;
        formModel.value = {
            id: row.id,
            title: row.title || '',
            cate_id: row.cate_name || '',
            cover_img: row.cover_img || ''
        };
        
        // 加载该文章的章节数据（从 localStorage 或模拟数据）
        loadChapters(row.id);
        
        if (formModel.value.cover_img) {
            if (formModel.value.cover_img instanceof File) {
                imageUrl.value = URL.createObjectURL(formModel.value.cover_img);
            } else {
                imageUrl.value = formModel.value.cover_img;
            }
        }
    } else {
        currentArticleId.value = Date.now();
        formModel.value = { ...defaultForm };
        imageUrl.value = '';
    }

    nextTick(() => {
        const titleInput = document.querySelector('.el-drawer .el-input__inner');
        if (titleInput) titleInput.focus();
    });
};

// 加载章节数据
const loadChapters = (articleId) => {
    const storedChapters = localStorage.getItem(`chapters_${articleId}`);
    if (storedChapters) {
        chapterList.value = JSON.parse(storedChapters);
    } else {
        // 模拟一些章节数据
        chapterList.value = [
            { id: 1, title: '第一章：序章', state: '发布', pub_date: '2023-10-01', content: '<p>这是第一章的内容...</p>' },
            { id: 2, title: '第二章：开端', state: '编辑中', pub_date: '2023-10-02', content: '<p>这是第二章的内容...</p>' },
            { id: 3, title: '第三章：发展', state: '发布', pub_date: '2023-10-03', content: '<p>这是第三章的内容...</p>' }
        ];
    }
};

// 保存章节数据到 localStorage
const saveChapters = () => {
    if (currentArticleId.value) {
        localStorage.setItem(`chapters_${currentArticleId.value}`, JSON.stringify(chapterList.value));
    }
};

const onSelectFile = (uploadFile) => {
    const file = uploadFile.raw;
    if (!file) return;

    const isImage = file.type.startsWith('image/');
    if (!isImage) {
        return ElMessage.error('只能上传图片文件（JPG、PNG等）');
    }

    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
        return ElMessage.error('图片大小不能超过2MB');
    }

    imageUrl.value = URL.createObjectURL(file);
    formModel.value.cover_img = file;
};

const removeImage = () => {
    imageUrl.value = '';
    formModel.value.cover_img = '';
};

// 新增章节
const onAddChapter = () => {
    chapterEditRef.value.open(currentArticleId.value);
};

// 编辑章节
const onEditChapter = (row) => {
    chapterEditRef.value.open(currentArticleId.value, row);
};

// 删除章节
const onDelChapter = (row) => {
    ElMessageBox.confirm(`确定删除章节《${row.title}》吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
    }).then(() => {
        handleDeleteChapter(row.id);
    }).catch(() => {});
};

const handleDeleteChapter = (id) => {
    const currentPageBeforeDelete = chapterCurrentPage.value;
    chapterList.value = chapterList.value.filter(item => item.id !== id);
    chapterTotal.value = chapterList.value.length;
    const itemsOnCurrentPage = filterChapterList.value.length;
    if (itemsOnCurrentPage === 0 && currentPageBeforeDelete > 1) {
        chapterCurrentPage.value = currentPageBeforeDelete - 1;
    }
    saveChapters();
    ElMessage({
        message: '章节删除成功',
        type: 'success'
    });
};

// 添加章节回调
const handleAddChapter = (newChapter) => {
    chapterList.value.unshift(newChapter);
    chapterTotal.value = chapterList.value.length;
    saveChapters();
};

// 编辑章节回调
const handleEditChapter = (updatedChapter) => {
    const index = chapterList.value.findIndex(item => item.id === updatedChapter.id);
    if (index !== -1) {
        chapterList.value.splice(index, 1, updatedChapter);
    }
    saveChapters();
};

// 修改章节状态
const toggleChapterState = (row) => {
    const newState = row.state === '发布' ? '编辑中' : '发布';
    row.state = newState;
    saveChapters();
    ElMessage.success(`章节状态已修改为"${newState}"`);
};

// 下拉框修改章节状态
const handleStateChange = (row) => {
    saveChapters();
    ElMessage.success(`章节状态已修改为"${row.state}"`);
};

const onPublish = (state) => {
    if (!formModel.value.title.trim()) {
        ElMessage.error('请输入文章标题');
        return;
    }
    
    formModel.value.state = state;
    const newArticle = { ...formModel.value };
    
    const matchedCate = props.options.find(item => item.name === newArticle.cate_id);
    newArticle.cate_name = matchedCate ? matchedCate.name : '其他';
    newArticle.pub_date = new Date().toISOString().split('T')[0];

    if (!newArticle.id) {
        newArticle.id = currentArticleId.value;
        emit('add-article', newArticle);
        ElMessage.success(state === '已发布' ? '文章发布成功' : '文章存稿成功');
    } else {
        emit('edit-article', newArticle);
        ElMessage.success(state === '已发布' ? '文章编辑并发布成功' : '文章编辑并存稿成功');
    }

    // 保存章节数据
    saveChapters();
    
    drawer.value = false;
    formModel.value = { ...defaultForm };
    imageUrl.value = '';
};

defineExpose({ open });
</script>

<template>
    <el-drawer 
        v-model="drawer" 
        :title="formModel.id ? '编辑文章' : '添加文章'" 
        size="80%"
        destroy-on-close
    >
        <el-form 
            :model="formModel" 
            ref="formRef" 
            label-width="80px"
        >
            <el-form-item label="文章标题">
                <el-input v-model="formModel.title" placeholder="请输入文章标题"></el-input>
            </el-form-item>
            
            <el-form-item label="文章分类">
                <ChannelSelect :options="options" v-model="formModel.cate_id"></ChannelSelect>
            </el-form-item>
            
            <el-form-item label="文章封面">
                <el-upload 
                    class="avatar-uploader" 
                    :show-file-list="false" 
                    :on-change="onSelectFile"
                    accept="image/*"
                    :auto-upload="false"
                >
                    <div class="upload-container">
                        <img 
                            v-if="imageUrl" 
                            :src="imageUrl" 
                            class="preview-img" 
                            alt="文章封面"
                        >
                        <el-icon v-else class="upload-plus-icon"><Plus /></el-icon>
                        <el-button 
                            v-if="imageUrl"
                            type="text" 
                            class="remove-btn" 
                            @click.stop="removeImage"
                        >
                            删除
                        </el-button>
                    </div>
                </el-upload>
                <div class="upload-hint">支持JPG、PNG格式，大小不超过2MB（完整显示无裁剪）</div>
            </el-form-item>
            
            <!-- 章节列表板块 -->
            <el-form-item>
                <div class="chapter-section">
                    <div class="section-header">
                        <span class="section-title">章节列表</span>
                        <el-button type="primary" @click="onAddChapter" :icon="Plus">新增章节</el-button>
                    </div>
                    
                    <el-table :data="filterChapterList" style="width: 100%;" class="chapter-table">
                        <el-table-column prop="title" label="章节标题">
                            <template #default="{row}">
                                <el-link type="primary">
                                    {{ row.title }}
                                </el-link>
                            </template>
                        </el-table-column>
                        <el-table-column prop="state" label="章节状态" width="120">
                            <template #default="{row}">
                                <el-tag :type="row.state === '发布' ? 'success' : 'info'" effect="plain">
                                    {{ row.state }}
                                </el-tag>
                            </template>
                        </el-table-column>
                        <el-table-column prop="pub_date" label="创建时间" width="120"></el-table-column>
                        <el-table-column label="操作" width="250">
                            <template #default="{row}">
                                <el-button type="primary" @click="onEditChapter(row)" :icon="Edit" circle plain></el-button>
                                <el-select 
                                    v-model="row.state" 
                                    @change="handleStateChange(row)"
                                    size="small"
                                    style="width: 100px; margin-left: 8px;"
                                >
                                    <el-option label="编辑中" value="编辑中"></el-option>
                                    <el-option label="发布" value="发布"></el-option>
                                </el-select>
                                <el-button type="danger" @click="onDelChapter(row)" :icon="Delete" circle plain style="margin-left: 8px;"></el-button>
                            </template>
                        </el-table-column>
                        <template #empty>
                            <div class="empty-box">
                                <el-empty description="暂无章节，请点击上方按钮添加"></el-empty>
                            </div>
                        </template>
                    </el-table>
                    
                    <el-pagination
                        v-if="chapterTotal > 0"
                        v-model:current-page="chapterCurrentPage"
                        v-model:page-size="chapterPageSize"
                        style="margin-top: 15px; text-align: right"
                        background
                        layout="prev, pager, next, total, sizes, jumper"
                        :page-sizes="[5, 10, 15]"
                        :total="chapterTotal"
                        @current-change="handleChapterPageChange"
                        @size-change="handleChapterSizeChange">
                    </el-pagination>
                </div>
            </el-form-item>
            
            <el-form-item>
                <el-button type="primary" @click="onPublish('已发布')">发布</el-button>
                <el-button type="info" @click="onPublish('草稿')" style="margin-left: 10px;">存稿</el-button>
                <el-button @click="drawer = false" style="margin-left: 10px;">取消</el-button>
            </el-form-item>
        </el-form>      
        
        <ChapterEdit 
            ref="chapterEditRef" 
            @add-chapter="handleAddChapter" 
            @edit-chapter="handleEditChapter"
        />
    </el-drawer> 
</template>

<style scoped>
.upload-container {
  width: 200px;
  height: 150px;
  border: 1px dashed #dcdfe6;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: border-color 0.3s;
  background-color: #f5f7fa;
  position: relative;
  overflow: hidden;
}

.upload-container:hover {
  border-color: #4096ff;
}

.preview-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
  margin: 0 auto;
}

.upload-plus-icon {
  font-size: 24px;
  color: #86909c;
}

.remove-btn {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  color: white;
  padding: 4px 0;
  font-size: 12px;
  opacity: 0;
  transition: opacity 0.3s;
}

.upload-container:hover .remove-btn {
  opacity: 1;
}

.upload-hint {
  margin-top: 8px;
  font-size: 12px;
  color: #86909c;
}

.chapter-section {
  width: 100%;
  padding: 16px;
  background-color: #fafafa;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.chapter-table {
  background-color: #fff;
  border-radius: 6px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

:deep(.chapter-table .el-table th) {
  background-color: #fafafa !important;
  font-weight: 500 !important;
  color: #4e5969 !important;
  border-bottom: 1px solid #f0f2f5 !important;
}

:deep(.chapter-table .el-table tr:hover > td) {
  background-color: #f5f8ff !important;
}

.empty-box {
  padding: 30px 0;
  text-align: center;
}

.el-form-item:last-child {
  margin-top: 20px;
}
</style>
